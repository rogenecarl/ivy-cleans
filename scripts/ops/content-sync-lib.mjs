/*
 * Pure compare and sync planning for content/<city>.json vs Neon ContentEntry.
 * The CLI in sync-content.mjs is the only caller that talks to the database.
 */

export const PROTECTED_CITIES = new Set(['minneapolis'])

const LIFECYCLE_FIELDS = new Set(['status'])

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical)
  if (value && typeof value === 'object') {
    const out = {}
    for (const key of Object.keys(value).sort()) out[key] = canonical(value[key])
    return out
  }
  return value
}

export function canonicalEqual(a, b) {
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b))
}

export function differingFields(fileDoc, neonDoc) {
  const keys = new Set([...Object.keys(fileDoc ?? {}), ...Object.keys(neonDoc ?? {})])
  return [...keys].filter((key) => !canonicalEqual(fileDoc?.[key], neonDoc?.[key])).sort()
}

export function contentFields(fields) {
  return fields.filter((field) => !LIFECYCLE_FIELDS.has(field))
}

/**
 * @param {{ key: string, fileDoc: object | null, neonRow: { data: object | null, deleted: boolean } | null }} input
 */
export function classifyCity({ key, fileDoc, neonRow }) {
  const lifecycle = []
  const fields = []

  if (!fileDoc && neonRow && !neonRow.deleted) {
    lifecycle.push({
      key,
      kind: 'missing-in-repo',
      detail: 'Neon has a live row and the repo has no content file',
    })
    return { key, lifecycle, fields }
  }

  if (fileDoc && !neonRow) {
    lifecycle.push({
      key,
      kind: 'missing-in-neon',
      detail: `repo file is present (status ${fileDoc.status ?? 'unknown'}) and Neon has no row`,
    })
    return { key, lifecycle, fields }
  }

  if (fileDoc && neonRow?.deleted) {
    lifecycle.push({
      key,
      kind: 'deleted-in-neon',
      detail: `Neon row is deleted; repo file is still present (status ${fileDoc.status ?? 'unknown'}). Sync will not restore it`,
    })
    return { key, lifecycle, fields }
  }

  if (!fileDoc || !neonRow) return { key, lifecycle, fields }

  const neonDoc = neonRow.data ?? {}
  if ((fileDoc.status ?? null) !== (neonDoc.status ?? null)) {
    lifecycle.push({
      key,
      kind: 'status-mismatch',
      detail: `file ${fileDoc.status ?? 'missing'} vs Neon ${neonDoc.status ?? 'missing'}`,
    })
  }

  fields.push(...contentFields(differingFields(fileDoc, neonDoc)))
  return { key, lifecycle, fields }
}

export function compareCities(repoDocs, neonRows) {
  const keys = [...new Set([...repoDocs.keys(), ...neonRows.keys()])].sort()
  const content = []
  const lifecycle = []
  for (const key of keys) {
    const result = classifyCity({
      key,
      fileDoc: repoDocs.get(key) ?? null,
      neonRow: neonRows.get(key) ?? null,
    })
    if (result.fields.length > 0) content.push({ key, fields: result.fields })
    lifecycle.push(...result.lifecycle)
  }
  return { content, lifecycle }
}

export function formatDriftReport(report, cityCount) {
  const lines = []
  if (report.content.length === 0 && report.lifecycle.length === 0) {
    lines.push(`in sync: ${cityCount} city documents match Neon`)
    return lines.join('\n')
  }

  if (report.content.length > 0) {
    lines.push(`content drift (${report.content.length}):`)
    for (const item of report.content) lines.push(`  ${item.key}: ${item.fields.join(', ')}`)
  } else {
    lines.push('content drift: none')
  }

  if (report.lifecycle.length > 0) {
    lines.push(`lifecycle (${report.lifecycle.length}):`)
    for (const item of report.lifecycle) lines.push(`  ${item.key}: ${item.kind} — ${item.detail}`)
  } else {
    lines.push('lifecycle: none')
  }
  return lines.join('\n')
}

export function parseArgs(argv) {
  const options = {
    sync: false,
    write: false,
    cities: null,
    fields: null,
    allCities: false,
    allowMinneapolis: false,
    allowDemote: false,
    allowResurrect: false,
    allowCreate: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const next = () => {
      const value = argv[++i]
      if (!value || value.startsWith('--')) throw new Error(`${arg} needs a value`)
      return value
    }
    if (arg === '--sync') options.sync = true
    else if (arg === '--write') options.write = true
    else if (arg === '--all-cities') options.allCities = true
    else if (arg === '--allow-minneapolis') options.allowMinneapolis = true
    else if (arg === '--allow-demote') options.allowDemote = true
    else if (arg === '--allow-resurrect') options.allowResurrect = true
    else if (arg === '--allow-create') options.allowCreate = true
    else if (arg === '--cities' || arg === '--city') {
      const values = next()
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
      options.cities = [...(options.cities ?? []), ...values]
    } else if (arg === '--fields') {
      options.fields = next()
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else {
      throw new Error(`unknown argument: ${arg}`)
    }
  }

  if (options.write && !options.sync) throw new Error('--write requires --sync')
  if (options.fields && options.fields.length === 0) throw new Error('--fields needs at least one field')
  return options
}

function selectedKeys(repoDocs, neonRows, options) {
  if (options.cities) return [...new Set(options.cities)].sort()
  if (options.allCities || !options.sync) {
    return [...new Set([...repoDocs.keys(), ...neonRows.keys()])].sort()
  }
  return [...repoDocs.keys()].sort()
}

function patchFields(base, fileDoc, fields) {
  const next = { ...(base ?? {}) }
  for (const field of fields) {
    if (!(field in fileDoc)) {
      throw new Error(`repo document has no field "${field}"`)
    }
    next[field] = fileDoc[field]
  }
  return next
}

/**
 * Plan writes. Never mutates. Safety refusals are listed in `skipped`.
 */
export function planSync(repoDocs, neonRows, options) {
  const writes = []
  const skipped = []
  const keys = selectedKeys(repoDocs, neonRows, options)

  if (options.write && !options.cities && !options.allCities) {
    return {
      writes,
      skipped: [{ key: '*', reason: '--write requires --cities <list> or --all-cities' }],
    }
  }

  for (const key of keys) {
    const fileDoc = repoDocs.get(key)
    const neonRow = neonRows.get(key)

    if (!fileDoc) {
      skipped.push({ key, reason: 'no repo file; sync never deletes a Neon row' })
      continue
    }
    if (PROTECTED_CITIES.has(key) && !options.allowMinneapolis) {
      skipped.push({ key, reason: 'Minneapolis is protected; pass --allow-minneapolis to overwrite it' })
      continue
    }
    if (neonRow?.deleted && !options.allowResurrect) {
      skipped.push({ key, reason: 'Neon row is deleted; pass --allow-resurrect to restore it' })
      continue
    }
    if (!neonRow && !options.allowCreate) {
      skipped.push({ key, reason: 'Neon has no row; pass --allow-create to insert one' })
      continue
    }

    let next
    try {
      next = options.fields ? patchFields(neonRow?.data ?? {}, fileDoc, options.fields) : fileDoc
    } catch (err) {
      skipped.push({ key, reason: err instanceof Error ? err.message : String(err) })
      continue
    }

    const neonStatus = neonRow?.data?.status
    if (neonStatus === 'live' && next.status === 'draft' && !options.allowDemote) {
      skipped.push({ key, reason: 'refusing to demote a live Neon row to draft; pass --allow-demote to override' })
      continue
    }

    if (neonRow && !neonRow.deleted && canonicalEqual(next, neonRow.data ?? {})) {
      skipped.push({ key, reason: 'already matches Neon' })
      continue
    }

    writes.push({
      key,
      mode: options.fields ? 'patch' : 'replace',
      fields: options.fields ?? differingFields(fileDoc, neonRow?.data ?? {}),
      data: next,
      resurrect: Boolean(neonRow?.deleted),
      create: !neonRow,
    })
  }

  return { writes, skipped }
}

export function formatSyncPlan(plan, { write }) {
  const lines = [write ? 'sync write:' : 'sync preview (no writes):']
  if (plan.writes.length === 0) lines.push('  nothing to write')
  for (const item of plan.writes) {
    const bits = [item.mode]
    if (item.fields?.length) bits.push(item.fields.join(', '))
    if (item.create) bits.push('create')
    if (item.resurrect) bits.push('resurrect')
    lines.push(`  ${item.key}: ${bits.join(' · ')}`)
  }
  if (plan.skipped.length > 0) {
    lines.push('skipped:')
    for (const item of plan.skipped) lines.push(`  ${item.key}: ${item.reason}`)
  }
  return lines.join('\n')
}
