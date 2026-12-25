// The research stage, step by step: the whole stage takes half an hour, and a serverless request is stopped long before
// that. Each step is one model call, saved as it lands, so a step that dies is the only thing lost.

import { MODELS, SEARCH_BUDGET, type ModelClient, type ResearchEvent } from '@/server/pipeline/model'
import { appendProgress } from '@/server/pipeline/progress'
import { asResearchResult, mergeSources, type ResearchResult } from '@/server/pipeline/sources'
import { acceptedResearch, researchFromClaims, toResearchAndClaims } from '@/server/pipeline/claims'
import { AreaStructureSchema, CityStructureSchema, ResearchStructuredSchema, type AreaStructure, type ResearchStructured } from '@/server/pipeline/schemas'
import { keywordsForCity } from '@/server/pipeline/keywords'
import { saveDraft, type DraftDoc } from '@/server/content/drafts'
import {
  RESEARCH_STRUCTURE_SYSTEM,
  buildAreaResearchPrompt,
  buildAreaStructuringPrompt,
  buildAreasResearchPrompt,
  buildCityStructuringPrompt,
  buildMetroResearchPrompt,
  buildResearchStructuringPrompt,
  composeFindings,
} from './prompts'
import {
  AreaListSchema,
  MAX_AREAS,
  MODEL_KEYS,
  applyUniquenessGate,
  normalizeResearchSlugs,
  normalizeSlug,
} from './research'

const areaPart = (name: string) => `area:${normalizeSlug(name)}`
const structurePart = (name: string) => `structure:${normalizeSlug(name)}`

// what is still owed, in order. The areas are unknown until the area list exists, so the list grows: ask again when it runs out.
export function pendingResearchItems(draft: DraftDoc): { slug: string; name: string }[] {
  if (draft.research) return []
  const parts = draft.researchParts ?? {}
  const items: { slug: string; name: string }[] = []
  if (parts.metro === undefined) items.push({ slug: 'metro', name: `${draft.facts.city} as a whole` })
  if (parts.areas === undefined) items.push({ slug: 'areas', name: `The areas ${draft.facts.city} serves` })
  const names = draft.researchAreaNames
  if (names === undefined) return [...items, { slug: 'area-list', name: 'Listing the areas' }]
  for (const name of names) {
    if (parts[areaPart(name)] === undefined) items.push({ slug: areaPart(name), name })
  }
  const structured = draft.researchAreaStructures ?? {}
  const areaResearchDone = names.every((name) => parts[areaPart(name)] !== undefined)
  if (!areaResearchDone) return items
  for (const name of names) {
    if (structured[normalizeSlug(name)] === undefined) items.push({ slug: structurePart(name), name: `Organising ${name}` })
  }
  return [...items, { slug: 'structure', name: 'Organising city-wide findings' }]
}

type StepArgs = { client: ModelClient; key: string; draft: DraftDoc; item: string }

export async function researchStep({ client, key, draft, item }: StepArgs): Promise<void> {
  const { facts } = draft
  if (draft.researchParts === undefined) {
    await appendProgress(key, {
      stage: 'research',
      kind: 'start',
      label: `Researching ${facts.city}: the city, its areas, then each area in turn`,
    })
  }
  const parts = (draft.researchParts ??= {})

  // a repeated request (a retry, a second tab) finds the step already saved
  const pass = async (modelKey: string, prompt: string, maxSearches: number, label: string) => {
    if (parts[item] !== undefined) return
    const onEvent = (e: ResearchEvent) => {
      // sync callback; the per-key progress chain serialises the writes
      void appendProgress(key, { stage: 'research', kind: e.kind, label: e.label }).catch(() => {})
    }
    await appendProgress(key, { stage: 'research', kind: 'search', label })
    const result = await client.research(prompt, modelKey, onEvent, { maxSearches })
    // a pass with no sources is a failed pass: every fact in it would be dropped as unsourced when the findings are organised
    if (result.sources.length === 0) {
      throw new Error(`research for "${label}" came back without a single web source — run this step again`)
    }
    parts[item] = result
    await saveDraft(key, draft)
  }

  if (item === 'metro') {
    await pass(MODEL_KEYS.researchMetro, buildMetroResearchPrompt(facts), SEARCH_BUDGET.metro, `${facts.city} as a whole: climate, housing, conditions`)
    return
  }
  if (item === 'areas') {
    await pass(MODEL_KEYS.researchAreas, buildAreasResearchPrompt(facts), SEARCH_BUDGET.areas, `The areas ${facts.city} serves`)
    return
  }
  if (item === 'area-list') {
    if (draft.researchAreaNames !== undefined) return
    await listAreas(client, draft)
    await saveDraft(key, draft)
    return
  }
  if (item.startsWith('structure:')) {
    await structureArea(client, key, draft, item)
    return
  }
  if (item === 'structure') {
    await structure(client, key, draft)
    return
  }
  const name = draft.researchAreaNames?.find((n) => areaPart(n) === item)
  if (name === undefined) throw new Error(`unknown research step "${item}" for "${key}"`)
  const slug = normalizeSlug(name)
  await pass(MODEL_KEYS.researchArea(slug), buildAreaResearchPrompt(facts, name, draft.researchAreaNames ?? []), SEARCH_BUDGET.area, `${name}: subdivisions, housing, conditions`)
}

async function listAreas(client: ModelClient, draft: DraftDoc): Promise<void> {
  const { facts, researchParts: parts = {} } = draft
  if (parts.areas === undefined) throw new Error(`research step "area-list" needs the areas pass first`)
  const { areas } = await client.generate({
    schema: AreaListSchema,
    key: MODEL_KEYS.researchAreaList,
    system: RESEARCH_STRUCTURE_SYSTEM,
    prompt: `Below are research findings listing the areas a cleaning company serves. Return each area's name exactly as the findings write it, in the order found, nothing else.\n\nFINDINGS\n${asResearchResult(parts.areas).text}`,
    model: MODELS.research,
  })
  // the brief asks for 8 to 10; the model sometimes lists more, and every extra area is a research pass and a page
  const names = [...new Set(areas.map((a) => a.name.trim()).filter((n) => n !== ''))].slice(0, MAX_AREAS)
  if (names.length === 0) {
    throw new Error(`research found no areas for ${facts.city} — the areas pass returned nothing usable; re-run research`)
  }
  draft.researchAreaNames = names
}

async function mergedFindings(draft: DraftDoc): Promise<{ findings: string; sources: NonNullable<DraftDoc['sources']> }> {
  const { researchParts: parts = {}, researchAreaNames: areaNames } = draft
  if (areaNames === undefined || parts.metro === undefined || parts.areas === undefined) {
    throw new Error('research findings are not complete')
  }
  for (const name of areaNames) {
    if (parts[areaPart(name)] === undefined) throw new Error(`research findings for ${name} are not complete`)
  }
  if (draft.findings && draft.sources) return { findings: draft.findings, sources: draft.sources }
  const perArea: Record<string, ResearchResult> = {}
  for (const name of areaNames) perArea[`area:${name}`] = asResearchResult(parts[areaPart(name)])
  const merged = mergeSources({ metro: asResearchResult(parts.metro), areas: asResearchResult(parts.areas), ...perArea })
  const findings = composeFindings(
    {
      metro: merged.texts.metro,
      areas: merged.texts.areas,
      perArea: Object.fromEntries(areaNames.map((name) => [name, merged.texts[`area:${name}`]])),
    },
    merged.sources,
  )
  draft.sources = merged.sources
  draft.findings = findings
  return { findings, sources: merged.sources }
}

function areaFindingsSlice(findings: string, area: string): string {
  const marker = `## ${area}\n`
  const start = findings.indexOf(marker)
  const sourcesAt = findings.indexOf('\n# SOURCES\n')
  const sources = sourcesAt === -1 ? '' : findings.slice(sourcesAt)
  if (start === -1) return findings
  const rest = findings.slice(start + marker.length)
  const next = rest.search(/\n## /)
  const body = next === -1 ? (sourcesAt === -1 ? rest : rest.slice(0, rest.indexOf('\n# SOURCES\n'))) : rest.slice(0, next)
  return `# ${area}\n${body.trim()}${sources}`
}

async function structureArea(client: ModelClient, key: string, draft: DraftDoc, item: string): Promise<void> {
  const { facts, researchAreaNames: areaNames } = draft
  const name = areaNames?.find((n) => structurePart(n) === item)
  if (name === undefined) throw new Error(`unknown research step "${item}" for "${key}"`)
  const slug = normalizeSlug(name)
  const stored = (draft.researchAreaStructures ??= {})
  if (stored[slug] !== undefined) return
  const { findings } = await mergedFindings(draft)
  await saveDraft(key, draft)
  const structured = await client.generate({
    schema: AreaStructureSchema,
    key: MODEL_KEYS.researchStructureArea(slug),
    system: RESEARCH_STRUCTURE_SYSTEM,
    prompt: buildAreaStructuringPrompt(areaFindingsSlice(findings, name), facts, name, areaNames ?? []),
    model: MODELS.research,
  })
  structured.slug = normalizeSlug(structured.slug)
  stored[slug] = structured
  await saveDraft(key, draft)
}

async function finishStructure(
  key: string,
  draft: DraftDoc,
  structured: ResearchStructured,
  sourceIds: ReadonlySet<string>,
): Promise<void> {
  const { facts } = draft
  for (const s of structured.suburbs) s.slug = normalizeSlug(s.slug)
  const sourced = toResearchAndClaims(structured, sourceIds)
  const normalized = normalizeResearchSlugs(sourced.research, facts.city)
  const kept = new Set(normalized.suburbs.map((s) => s.slug))
  draft.researchFull = normalized
  draft.claims = sourced.claims.filter((c) => c.area === null || kept.has(c.area))
  const { scored } = applyUniquenessGate(acceptedResearch(normalized, draft.claims))
  const r = researchFromClaims(normalized, draft.claims)
  if (r.suburbs.length === 0) {
    throw new Error(`organising the findings for ${facts.city} left no areas — run research's last step again`)
  }
  draft.research = r
  const skipped = scored.filter((s) => s.verdict === 'skip')
  const subdivisionCount = r.suburbs.reduce((n, s) => n + s.subdivisions.length, 0)
  await appendProgress(key, {
    stage: 'research',
    kind: 'found',
    label: `${r.suburbs.length} areas · ${r.zips.length} ZIP codes · ${subdivisionCount} subdivisions · ${r.keywords.length} search phrases`,
  })
  await appendProgress(key, {
    stage: 'research',
    kind: 'found',
    label:
      `${r.suburbs.length} of ${scored.length} areas will get a page` +
      (skipped.length ? ` · no developments found for ${skipped.map((s) => s.suburb.name).join(', ')}` : ''),
  })
  await appendProgress(key, { stage: 'research', kind: 'done', label: 'Research complete' })
}

async function structure(client: ModelClient, key: string, draft: DraftDoc): Promise<void> {
  if (draft.research) return
  const { facts, researchParts: parts = {}, researchAreaNames: areaNames } = draft
  const areaStructures = draft.researchAreaStructures ?? {}
  const areaSlugs = (areaNames ?? []).map((n) => normalizeSlug(n))
  const splitReady = areaSlugs.length > 0 && areaSlugs.every((slug) => areaStructures[slug] !== undefined)

  if (splitReady) {
    const owed = pendingResearchItems(draft).filter((i) => i.slug !== 'structure')
    if (owed.length > 0) {
      throw new Error(`research step "structure" for "${key}" needs ${owed.map((i) => i.slug).join(', ')} first`)
    }
    const { findings, sources } = await mergedFindings(draft)
    await saveDraft(key, draft)
    await appendProgress(key, {
      stage: 'research',
      kind: 'found',
      label: `Collected ${findings.length.toLocaleString()} chars of findings — structuring city-wide facts`,
    })
    const keywords = await keywordsForCity(facts.city, facts.state, areaNames ?? [])
    const cityWide = await client.generate({
      schema: CityStructureSchema,
      key: MODEL_KEYS.researchStructureCity,
      system: RESEARCH_STRUCTURE_SYSTEM,
      prompt: buildCityStructuringPrompt(findings, facts, keywords),
      model: MODELS.research,
    })
    const suburbs = areaSlugs.map((slug) => areaStructures[slug] as AreaStructure)
    const structured: ResearchStructured = {
      suburbs,
      conditions: cityWide.conditions,
      zips: cityWide.zips,
      keywords: cityWide.keywords.length > 0 ? cityWide.keywords : keywords,
    }
    await finishStructure(key, draft, structured, new Set(sources.map((s) => s.id)))
    return
  }

  const missing = [
    ...(parts.metro === undefined ? ['metro'] : []),
    ...(parts.areas === undefined ? ['areas'] : []),
    ...(areaNames === undefined ? ['area-list'] : areaNames.filter((name) => parts[areaPart(name)] === undefined).map(areaPart)),
  ]
  if (missing.length > 0) {
    throw new Error(`research step "structure" for "${key}" needs ${missing.join(', ')} first`)
  }
  if (areaNames === undefined || parts.metro === undefined || parts.areas === undefined) {
    throw new Error(`research step "structure" for "${key}" needs the area findings first`)
  }

  const perArea: Record<string, ResearchResult> = {}
  for (const name of areaNames) perArea[`area:${name}`] = asResearchResult(parts[areaPart(name)])
  const merged = mergeSources({ metro: asResearchResult(parts.metro), areas: asResearchResult(parts.areas), ...perArea })
  const findings = composeFindings(
    {
      metro: merged.texts.metro,
      areas: merged.texts.areas,
      perArea: Object.fromEntries(areaNames.map((name) => [name, merged.texts[`area:${name}`]])),
    },
    merged.sources,
  )
  draft.sources = merged.sources
  // persist the raw findings before structuring: the only evidence of what research found
  draft.findings = findings
  await saveDraft(key, draft)

  await appendProgress(key, {
    stage: 'research',
    kind: 'found',
    label: `Collected ${findings.length.toLocaleString()} chars of findings — structuring`,
  })
  const keywords = await keywordsForCity(facts.city, facts.state, areaNames)
  const structured = await client.generate({
    schema: ResearchStructuredSchema,
    key: MODEL_KEYS.researchStructure,
    system: RESEARCH_STRUCTURE_SYSTEM,
    prompt: buildResearchStructuringPrompt(findings, facts, keywords),
    model: MODELS.research,
  })
  if (structured.keywords.length === 0) structured.keywords = keywords
  await finishStructure(key, draft, structured, new Set(merged.sources.map((s) => s.id)))
}
