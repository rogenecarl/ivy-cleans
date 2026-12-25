#!/usr/bin/env node
// Austin (and other tenants) contextual link graph. Nav/footer chrome is excluded.
// Usage:
//   CITY=austin node scripts/internal-link-graph.mjs > seo/austin-internal-link-graph.json
// Snapshot the before run to seo/austin-internal-link-graph.before.json.
import { spawnSync } from 'node:child_process'

const result = spawnSync('npx', ['tsx', 'scripts/internal-link-graph.ts'], {
  stdio: ['ignore', 'pipe', 'inherit'],
  encoding: 'utf8',
  cwd: process.cwd(),
  env: { ...process.env, CONTENT_STORE: process.env.CONTENT_STORE ?? 'file' },
})
if (result.status !== 0) process.exit(result.status ?? 1)
process.stdout.write(result.stdout)
