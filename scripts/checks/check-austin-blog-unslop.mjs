#!/usr/bin/env node
// Unslop scan of the four Austin Wave 2 blog posts. Exits 1 on any hit.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = join(dirname(fileURLToPath(import.meta.url)), '../../content/blog/austin')

const BANNED_WORDS = [
  'delve',
  'pivotal',
  'tapestry',
  'landscape',
  'elevate',
  'seamless',
  'robust',
  'world-class',
  'showcase',
  'utilize',
  'leverage',
  'moreover',
  'furthermore',
  'additionally',
]

const hits = []

function scan(file, field, text) {
  if (text.includes('\u2014')) hits.push(`${file} ${field}: em dash`)
  if (text.includes('\u2013')) hits.push(`${file} ${field}: en dash`)
  if (text.includes(' - ')) hits.push(`${file} ${field}: spaced hyphen`)
  if (/[\u2018\u2019\u201C\u201D]/.test(text)) hits.push(`${file} ${field}: curly quote`)
  const lower = text.toLowerCase()
  for (const word of BANNED_WORDS) {
    const re = new RegExp(`\\b${word.replace('-', '\\-')}\\b`, 'i')
    if (re.test(text)) hits.push(`${file} ${field}: banned word "${word}"`)
  }
  if (/not just\b[\s\S]{0,80}\bbut\b/i.test(text)) hits.push(`${file} ${field}: not-just frame`)
  if (/\bin today's fast-paced world\b/i.test(lower)) hits.push(`${file} ${field}: stock opener`)
  if (/\blet's dive in\b/i.test(lower)) hits.push(`${file} ${field}: stock opener`)
}

for (const name of readdirSync(DIR).filter((n) => n.endsWith('.json')).sort()) {
  const post = JSON.parse(readFileSync(join(DIR, name), 'utf8'))
  for (const field of ['title', 'metaTitle', 'metaDescription', 'html']) {
    scan(name, field, String(post[field] ?? ''))
  }
}

if (hits.length) {
  for (const hit of hits) console.error(hit)
  console.error(`${hits.length} slop hits`)
  process.exit(1)
}

console.log('0 slop hits')
