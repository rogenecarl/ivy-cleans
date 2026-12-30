#!/usr/bin/env node
/*
 * Compare content/<city>.json files with Neon ContentEntry rows (kind='city').
 *
 *   node scripts/ops/sync-content.mjs
 *     Read-only drift check. Canonical compare, so key order does not count.
 *     Prints content field diffs separately from lifecycle mismatches.
 *     Exits 1 when anything drifts.
 *
 *   node scripts/ops/sync-content.mjs --sync
 *     Preview writes. Does not touch Neon.
 *
 *   node scripts/ops/sync-content.mjs --sync --write --cities alexandria --fields areaSeo,guide
 *     Patch only those fields on the named cities.
 *
 * Safety defaults: never demote live to draft, never resurrect a deleted row,
 * never overwrite Minneapolis, never insert a missing row. Override only with
 * --allow-demote, --allow-resurrect, --allow-minneapolis, --allow-create.
 * --write also requires --cities or --all-cities.
 *
 * Production reads the Neon row before the committed file. After a content
 * change lands in git, patch the row or the live site keeps serving the old
 * document.
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import pg from 'pg'
import {
  compareCities,
  formatDriftReport,
  formatSyncPlan,
  parseArgs,
  planSync,
} from './content-sync-lib.mjs'

for (const f of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(f)
  } catch {
    // absent
  }
}

const HELP = `Usage:
  node scripts/ops/sync-content.mjs
  node scripts/ops/sync-content.mjs --sync [--cities a,b] [--fields areaSeo,guide]
  node scripts/ops/sync-content.mjs --sync --write --cities a,b [--fields areaSeo,guide]

  --sync                 preview a sync (default for pnpm sync:content)
  --write                actually write; requires --cities or --all-cities
  --cities a,b           limit to these city keys
  --fields areaSeo,guide patch only these top-level fields onto the Neon row
  --all-cities           allow --write without naming cities
  --allow-minneapolis    permit overwriting the Minneapolis row
  --allow-demote         permit writing status draft over a live Neon row
  --allow-resurrect      permit restoring a deleted Neon row
  --allow-create         permit inserting a city that has no Neon row
`

let options
try {
  options = parseArgs(process.argv.slice(2))
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err))
  process.exit(1)
}

if (options.help) {
  console.log(HELP)
  process.exit(0)
}

if (!process.env.DATABASE_URL?.trim()) {
  console.error('DATABASE_URL is missing. This script needs Neon to compare ContentEntry rows.')
  process.exit(1)
}

const CONTENT = path.join(process.cwd(), 'content')
const files = (await readdir(CONTENT))
  .filter((name) => name.endsWith('.json') && !name.startsWith('_'))
  .map((name) => name.slice(0, -5))
  .sort()

const repoDocs = new Map()
for (const key of files) {
  repoDocs.set(key, JSON.parse(await readFile(path.join(CONTENT, `${key}.json`), 'utf-8')))
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 30000 })
const { rows } = await pool.query(`select key, data, deleted from "ContentEntry" where kind = 'city'`)
const neonRows = new Map(rows.map((row) => [row.key, row]))

const report = compareCities(repoDocs, neonRows)
console.log(formatDriftReport(report, files.length))

if (!options.sync) {
  await pool.end()
  process.exit(report.content.length === 0 && report.lifecycle.length === 0 ? 0 : 1)
}

const plan = planSync(repoDocs, neonRows, options)
console.log(`\n${formatSyncPlan(plan, { write: options.write })}`)

if (!options.write) {
  await pool.end()
  process.exit(0)
}

if (plan.writes.length === 0 && plan.skipped.some((item) => item.key === '*')) {
  await pool.end()
  process.exit(1)
}

for (const item of plan.writes) {
  await pool.query(
    `insert into "ContentEntry" (kind, key, data, deleted, "updatedAt")
     values ('city', $1, $2::jsonb, false, now())
     on conflict (kind, key) do update set data = excluded.data, deleted = false, "updatedAt" = now()`,
    [item.key, JSON.stringify(item.data)],
  )
  console.log(`  wrote ${item.key}`)
}

await pool.end()
const refused = plan.skipped.filter((item) => item.reason !== 'already matches Neon')
if (refused.length > 0 && options.cities) {
  console.error('some requested cities were skipped')
  process.exit(1)
}
console.log('sync complete')
