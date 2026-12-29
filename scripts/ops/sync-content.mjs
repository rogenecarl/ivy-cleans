#!/usr/bin/env node
/*
 * Compare content/<city>.json files with Neon ContentEntry rows (kind='city').
 *
 *   node --env-file=.env scripts/ops/sync-content.mjs
 *     Read-only drift check (default). Prints cities that differ, exist only
 *     in the repo, or exist only in Neon. Exits 1 when anything drifts.
 *
 *   node --env-file=.env scripts/ops/sync-content.mjs --sync
 *     Writes each repo city document into Neon (upsert, deleted=false).
 *     Does not delete Neon rows that have no matching file.
 *
 * Production reads the Neon row before the committed file. After a content
 * change lands in git, run --sync (or update the row another way) or the
 * live site keeps serving the old document.
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import pg from 'pg'

for (const f of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(f)
  } catch {
    // absent
  }
}

const SYNC = process.argv.includes('--sync')
const CONTENT = path.join(process.cwd(), 'content')

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b)
}

if (!process.env.DATABASE_URL?.trim()) {
  console.error('DATABASE_URL is missing. This script needs Neon to compare ContentEntry rows.')
  process.exit(1)
}

const files = (await readdir(CONTENT))
  .filter((name) => name.endsWith('.json') && !name.startsWith('_'))
  .map((name) => name.slice(0, -5))
  .sort()

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 30000 })
const { rows } = await pool.query(`select key, data, deleted from "ContentEntry" where kind = 'city'`)
const neon = new Map(rows.map((r) => [r.key, r]))

const drift = []
for (const key of files) {
  const fileDoc = JSON.parse(await readFile(path.join(CONTENT, `${key}.json`), 'utf-8'))
  const row = neon.get(key)
  if (!row) {
    drift.push({ key, kind: 'missing-in-neon' })
    continue
  }
  if (row.deleted) {
    drift.push({ key, kind: 'deleted-in-neon' })
    continue
  }
  if (!same(fileDoc, row.data)) drift.push({ key, kind: 'differs' })
}
for (const key of neon.keys()) {
  if (!files.includes(key) && !neon.get(key).deleted) drift.push({ key, kind: 'missing-in-repo' })
}

if (drift.length === 0) {
  console.log(`in sync: ${files.length} city documents match Neon`)
} else {
  console.log(`${drift.length} drift finding(s):`)
  for (const item of drift) console.log(`  ${item.key}: ${item.kind}`)
}

if (!SYNC) {
  await pool.end()
  process.exit(drift.length === 0 ? 0 : 1)
}

console.log('\n--sync: writing repo city documents into Neon')
for (const key of files) {
  const fileDoc = JSON.parse(await readFile(path.join(CONTENT, `${key}.json`), 'utf-8'))
  await pool.query(
    `insert into "ContentEntry" (kind, key, data, deleted, "updatedAt")
     values ('city', $1, $2::jsonb, false, now())
     on conflict (kind, key) do update set data = excluded.data, deleted = false, "updatedAt" = now()`,
    [key, JSON.stringify(fileDoc)],
  )
  console.log(`  wrote ${key}`)
}
await pool.end()
console.log('sync complete')
