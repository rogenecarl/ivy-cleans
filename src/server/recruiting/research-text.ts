// src/server/recruiting/research-text.ts
// The local paragraphs of a site's job page and partner page, assembled from the city's own research when no
// hand-written text is stored. Every fact comes from research (area names, housing notes, copy-safe conditions), so
// each city reads differently; nothing is invented and every sentence passes the contractor wording check.
import type { CityContent, Condition, Suburb } from '@/server/content/types'
import { blockedTerms } from './wording'

const AREAS_DESCRIBED = 3
const CONDITIONS_USED = 2
const MAX_CLAUSE = 165

// research prose sometimes carries marketing words; plain ones replace them (lower case only: "Tapestry" is a place)
const SLOP_SWAP: Record<string, string> = { tapestry: 'mix', 'world-class': '', vibrant: 'busy', robust: 'steady', pivotal: 'key', crucial: 'important', seamless: 'smooth', bustling: 'busy' }
const SLOP_WORDS = new RegExp(`\\b(${Object.keys(SLOP_SWAP).join('|')})\\b`, 'g')

// research notes read as clauses; these leading verbs mean the sentence has no subject of its own
const SUBJECTLESS = /^(increases|means|makes|requires|adds|leads|keeps|creates|brings|raises|needs|calls)\b/i

// sentence ends, except after abbreviations ("St. Paul", "Dr. Phillips")
function firstSentenceOf(text: string): string {
  let out = ''
  for (const piece of text.split(/(?<=[.!?])\s+/)) {
    out = out ? `${out} ${piece}` : piece
    if (!/\b(?:St|Mt|Ft|Dr|Mr|Mrs|Ms|No|vs|Ave|Blvd)\.$/.test(out)) break
  }
  return out
}

// research prose -> one plain clause: no dashes or asides, no price figures, cut at the first semicolon, capped at a
// natural break before MAX_CLAUSE
function clause(text: string): string | null {
  let s = text
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*[\u2013\u2014]\s*/g, ', ')
    .replace(/\be\.g\.\s*/gi, 'for example ')
    .replace(/\btarget homes\b/gi, 'homes')
    .replace(SLOP_WORDS, (w) => SLOP_SWAP[w.toLowerCase()] ?? w)
    .replace(/\s{2,}/g, ' ')
    .trim()
  s = firstSentenceOf(s)
  s = s.split(';')[0].trim().replace(/[.!?]+$/, '')
  // a price figure goes, not the whole sentence
  s = s.split(', ').filter((part) => !part.includes('$')).join(', ')
  if (s.length > MAX_CLAUSE) {
    const cut = Math.max(s.lastIndexOf(', ', MAX_CLAUSE), s.lastIndexOf(' and ', MAX_CLAUSE), s.lastIndexOf(' with ', MAX_CLAUSE))
    if (cut < 60) return null
    s = s.slice(0, cut).replace(/[\s,;:]+$/, '')
  }
  if (s.length < 20 || s.includes('$') || SUBJECTLESS.test(s) || blockedTerms(s).length > 0) return null
  return s
}

// lower-case the first word only when it is an ordinary word, never a name ("Edina's", "St. Paul", "Craftsman")
const ORDINARY_START = /^(a|an|the|much|housing|homes?|typical|most|many|mostly|primarily|mix|dominated|classic|one|two|single|older|newer|modern|mid|large|small|spans|dates|developed|built)\b/i
const lowerFirst = (s: string) => (ORDINARY_START.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s)
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function areaLines(areas: Suburb[]): string[] {
  const lines: string[] = []
  for (const area of areas) {
    const housing = clause(area.housingCharacter)
    if (housing) lines.push(`Homes in ${area.name}: ${lowerFirst(housing)}.`)
    if (lines.length === AREAS_DESCRIBED) break
  }
  return lines
}

function conditionLines(c: CityContent): string[] {
  const all: Condition[] = [...(c.research.conditions ?? []), ...c.research.suburbs.flatMap((s) => s.conditions ?? [])]
  const seen = new Set<string>()
  const lines: string[] = []
  for (const cond of all) {
    if (!cond.copySafe) continue
    const line = clause(cond.implication)
    if (!line || seen.has(line)) continue
    seen.add(line)
    lines.push(`${upperFirst(line)}.`)
    if (lines.length === CONDITIONS_USED) break
  }
  return lines
}

/** The job page's local text, or null when the research is too thin to say anything real. */
export function researchJobsText(c: CityContent): string | null {
  const areas = areaLines(c.research.suburbs)
  if (areas.length < 2) return null
  const conditions = conditionLines(c)
  const first = [`Jobs around ${c.city} cover a wide mix of homes.`, ...areas].join(' ')
  const second = conditions.length > 0 ? ['A few things shape the work here.', ...conditions].join(' ') : null
  return second ? `${first}\n\n${second}` : first
}

/** The partner page's local text, or null when the research is too thin. */
export function researchPartnerText(c: CityContent): string | null {
  const names = c.research.suburbs.map((s) => s.name)
  const areas = areaLines(c.research.suburbs.slice().reverse())
  if (names.length < 2 || areas.length < 2) return null
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
  const conditions = conditionLines(c).slice(0, 2)
  return [
    `Handed-off work covers ${c.city} and nearby areas, including ${list}. Partner crews usually settle into one part of town to keep drive times short.`,
    [`Homes vary from area to area.`, ...areas, ...conditions].join(' '),
  ].join('\n\n')
}

// every sentence of a research note, abbreviation-aware ("St. Paul"), each tidied by clause()
function sentencesOf(text: string, max: number): string[] {
  const out: string[] = []
  let rest = text.trim()
  while (rest && out.length < max) {
    const first = firstSentenceOf(rest)
    rest = rest.slice(first.length).trim()
    const c = clause(first)
    if (c) out.push(c)
  }
  return out
}

const AREA_HOUSING_SENTENCES = 3
const AREA_CONDITIONS = 4

/** One area job page's local text: that area's housing, its neighbourhoods and every copy-safe condition it has. */
export function researchAreaText(c: CityContent, area: Suburb): string | null {
  const housing = sentencesOf(area.housingCharacter, AREA_HOUSING_SENTENCES)
  const places = area.subdivisions.slice(0, 6)
  const near = places.length > 0 ? `Jobs here include homes around ${places.length > 1 ? `${places.slice(0, -1).join(', ')} and ${places.at(-1)}` : places[0]}.` : ''
  if (housing.length === 0 && !near) return null

  const conditions: string[] = []
  for (const cond of area.conditions ?? []) {
    if (!cond.copySafe) continue
    const line = clause(cond.implication)
    if (line) conditions.push(`${upperFirst(line)}.`)
    if (conditions.length === AREA_CONDITIONS) break
  }

  const [lead, ...more] = housing
  const opening = lead
    ? lead.startsWith(area.name)
      ? `${lead}.`
      : `Homes in ${area.name}: ${lowerFirst(lead)}.`
    : `Cleaning jobs in ${area.name} cover homes across the area.`
  const first = [opening, ...more.map((m) => `${upperFirst(m)}.`), near].filter(Boolean).join(' ')
  return conditions.length > 0 ? `${first}\n\n${[`A few things shape the work in ${area.name}.`, ...conditions].join(' ')}` : first
}
