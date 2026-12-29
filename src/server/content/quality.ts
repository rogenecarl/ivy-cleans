// src/server/content/quality.ts
// Did the copy do what the prompt asked? Entities named, operator facts used, banned phrases absent.
// similarity.ts covers duplication. Takes only the document: it runs at publish, after the sidecar is gone.
// Not checked here: reading level, once-per-page phrases, cross-page convergence (needs a rubric call).
import { SERVICE_SLUGS, serviceBySlug } from '@/site/data/services/registry'
import type { CityContent, Suburb } from './types'

// Defined here, not in pipeline/stages/, to avoid a content -> pipeline cycle; stages/prompts.ts imports it.
// `peace of mind` / `exceptional` are allowed once per page, which this module can't express.
export const BANNED_PHRASES: readonly string[] = [
  'nestled in the heart of',
  "whether you're a busy professional",
  'we understand that every home',
  'look no further',
  "in today's fast-paced world",
  'hustle and bustle',
  'vibrant community',
  "we've got you covered",
  'trusted partner',
  'when it comes to',
  'at the end of the day',
  'second to none',
  'meticulous',
  'assertively declare',
  'put our skills to the test',
  'unmatched',
  'thrilled to be',
  'epitome of excellence',
  'top most',
  'supersede',
  'janitorial',
  'workplace',
  'office upkeep',
  'commercial cleaning',
  'office cleaning',
  'home or business',
]

// subdivisions a page must name: three, capped at what the area has
export const SUBDIVISIONS_REQUIRED = 3

export type QualityRule =
  | 'entity-coverage'
  | 'banned-phrase'
  | 'slop-pattern'
  | 'area-code'
  | 'unknown-place'
  | 'other-city'
  | 'review-claim'
  | 'hours'
  | 'long-sentence'
  | 'anchor'
  | 'area-seo'

export interface QualityFinding {
  /** The slot, or the area prefix when the finding spans an area's three slots. */
  slot: string
  rule: QualityRule
  /** One line an operator can act on without opening the page. */
  detail: string
  // blocking = failed to use something real it was given; warn = phrased badly
  blocking: boolean
}

/** Every slot's text, flattened — array slots joined, so one pass reads all copy. */

/** The three slots one area page is assembled from, as a single lowercased string. */
function areaText(sections: CityContent['sections'], slug: string): string {
  return ['intro', 'homes', 'local']
    .map((part) => sections[`suburb.${slug}.${part}`])
    .map((v) => (Array.isArray(v) ? v.join(' ') : (v ?? '')))
    .join(' ')
    .toLowerCase()
}

function entityCoverage(suburbs: readonly Suburb[], sections: CityContent['sections']): QualityFinding[] {
  const out: QualityFinding[] = []
  for (const suburb of suburbs) {
    // Nothing to demand: the gate drops these before generation, and a row
    // added by hand in the suburbs editor legitimately has none.
    if (suburb.subdivisions.length === 0) continue

    const required = Math.min(SUBDIVISIONS_REQUIRED, suburb.subdivisions.length)
    const page = areaText(sections, suburb.slug)
    const named = suburb.subdivisions.filter((name) => page.includes(name.toLowerCase()))

    if (named.length < required) {
      out.push({
        slot: `suburb.${suburb.slug}`,
        rule: 'entity-coverage',
        detail: `names ${named.length} of ${suburb.subdivisions.length} researched subdivisions; needs ${required}`,
        blocking: true,
      })
    }
  }
  return out
}


// area codes by state, for the one check that matters: does the phone plausibly belong here?
// Not exhaustive; an unlisted state produces no finding. Warns, never refuses.
const AREA_CODES: Record<string, readonly string[]> = {
  AL: ['205', '251', '256', '334', '659', '938'],
  AZ: ['480', '520', '602', '623', '928'],
  CA: ['209', '213', '279', '310', '323', '341', '408', '415', '424', '442', '510', '530', '559', '562', '619', '626', '628', '650', '657', '661', '669', '707', '714', '747', '760', '805', '818', '820', '831', '840', '858', '909', '916', '925', '949', '951'],
  CO: ['303', '719', '720', '970', '983'],
  CT: ['203', '475', '860', '959'],
  FL: ['239', '305', '321', '324', '352', '386', '407', '448', '561', '656', '689', '727', '754', '772', '786', '813', '850', '863', '904', '941', '954'],
  GA: ['229', '404', '470', '478', '678', '706', '762', '770', '912', '943'],
  IL: ['217', '224', '309', '312', '331', '447', '464', '618', '630', '708', '773', '779', '815', '847', '872'],
  IN: ['219', '260', '317', '463', '574', '765', '812', '930'],
  MA: ['339', '351', '413', '508', '617', '774', '781', '857', '978'],
  MD: ['227', '240', '301', '410', '443', '667'],
  MI: ['231', '248', '269', '313', '517', '586', '616', '679', '734', '810', '906', '947', '989'],
  MN: ['218', '320', '507', '612', '651', '763', '924', '952'],
  MO: ['235', '314', '417', '557', '573', '636', '660', '816', '975'],
  NC: ['252', '336', '472', '704', '743', '828', '910', '919', '980', '984'],
  NJ: ['201', '551', '609', '640', '732', '848', '856', '862', '908', '973'],
  NV: ['702', '725', '775'],
  NY: ['212', '315', '329', '332', '347', '363', '516', '518', '585', '607', '624', '631', '646', '680', '716', '718', '838', '845', '914', '917', '929', '934'],
  OH: ['216', '220', '234', '283', '326', '330', '380', '419', '436', '440', '513', '567', '614', '740', '937'],
  OR: ['458', '503', '541', '971'],
  PA: ['215', '223', '267', '272', '412', '445', '484', '570', '582', '610', '717', '724', '814', '835', '878'],
  SC: ['803', '839', '843', '854', '864'],
  TN: ['423', '615', '629', '731', '865', '901', '931'],
  TX: ['210', '214', '254', '281', '325', '346', '361', '409', '430', '432', '469', '512', '621', '682', '713', '726', '737', '806', '817', '830', '832', '903', '915', '936', '940', '945', '956', '972', '979'],
  UT: ['385', '435', '801'],
  VA: ['276', '434', '540', '571', '703', '757', '804', '826', '948'],
  WA: ['206', '253', '360', '425', '509', '564'],
  WI: ['262', '274', '353', '414', '534', '608', '715', '920'],
}

/** Warns when a city's phone plainly belongs to a different state. */
function areaCode(doc: CityContent): QualityFinding[] {
  const codes = AREA_CODES[doc.state]
  if (!codes) return []
  const digits = doc.phone.replace(/\D/g, '')
  const code = digits.length === 11 ? digits.slice(1, 4) : digits.slice(0, 3)
  if (code === '' || codes.includes(code)) return []
  return [
    {
      slot: 'phone',
      rule: 'area-code',
      detail: `area code ${code} is not a ${doc.state} code — every page carries this number`,
      blocking: false,
    },
  ]
}

function bannedPhrases(sections: CityContent['sections']): QualityFinding[] {
  const out: QualityFinding[] = []
  for (const [slot, value] of Object.entries(sections)) {
    const text = (Array.isArray(value) ? value.join(' ') : value).toLowerCase()
    for (const phrase of BANNED_PHRASES) {
      if (text.includes(phrase)) {
        out.push({ slot, rule: 'banned-phrase', detail: `contains "${phrase}"`, blocking: false })
      }
    }
  }
  return out
}

// Kept off BANNED_PHRASES: Minneapolis clone copy still uses "not just", and the
// template sweeps read the shared list. Warn only, same as a banned phrase.
const SLOP_PATTERNS: ReadonlyArray<{ re: RegExp; detail: string }> = [
  { re: /[—–]/, detail: 'contains an em dash or en dash' },
  { re: /\bnot just\b/i, detail: 'contains a "not just" frame' },
  { re: /\bmore than just\b/i, detail: 'contains a "more than just" frame' },
]

function slopPatterns(sections: CityContent['sections']): QualityFinding[] {
  const out: QualityFinding[] = []
  for (const [slot, value] of Object.entries(sections)) {
    const text = Array.isArray(value) ? value.join(' ') : value
    for (const pattern of SLOP_PATTERNS) {
      if (pattern.re.test(text)) {
        out.push({ slot, rule: 'slop-pattern', detail: pattern.detail, blocking: false })
      }
    }
  }
  return out
}

/** Capitalised phrases the copy may use that are not research places. */
export const PLACE_ALLOW: readonly string[] = ['Ivy Cleans']

// capitalised multi-word phrases research never named — advisory: a likely invented place, or just a proper noun
function unknownPlaces(doc: CityContent): QualityFinding[] {
  const known = new Set(
    [
      doc.city,
      doc.stateName,
      ...PLACE_ALLOW,
      ...doc.research.suburbs.flatMap((s) => [s.name, ...s.subdivisions]),
    ].map((n) => n.toLowerCase()),
  )
  const services = SERVICE_SLUGS.map((slug) => serviceBySlug(slug)?.name.toLowerCase() ?? '')
  const isKnown = (phrase: string) => {
    const p = phrase.toLowerCase()
    return known.has(p) || services.some((name) => name.includes(p))
  }
  const out: QualityFinding[] = []
  for (const [slot, value] of Object.entries(doc.sections)) {
    const text = Array.isArray(value) ? value.join(' ') : value
    const seen = new Set<string>()
    for (const match of text.matchAll(/[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/g)) {
      let phrase = match[0]
      // a sentence's first word is capitalised anyway: judge what follows it
      if (/(^|[.!?]\s*)$/.test(text.slice(0, match.index))) phrase = phrase.split(/\s+/).slice(1).join(' ')
      if (!phrase.includes(' ') || isKnown(phrase) || seen.has(phrase)) continue
      seen.add(phrase)
      out.push({ slot, rule: 'unknown-place', detail: `names "${phrase}", which research never found`, blocking: false })
    }
  }
  return out
}

const IVY_CITY_NAMES = [
  'Minneapolis',
  'Houston',
  'Orlando',
  'Austin',
  'Alexandria',
  'Bowie',
  'Frisco',
  'Castle Rock',
  'Rio Rancho',
  'Queen Creek',
  'Rockwall',
  'McKinney',
  'Goodyear',
  'Downers Grove',
] as const

function isCloneCity(doc: CityContent): boolean {
  return doc.city === 'Minneapolis'
}

function allCopy(doc: CityContent): { slot: string; text: string }[] {
  const out: { slot: string; text: string }[] = []
  for (const [slot, value] of Object.entries(doc.sections)) {
    out.push({ slot, text: Array.isArray(value) ? value.join(' ') : value })
  }
  for (const [slug, seo] of Object.entries(doc.areaSeo ?? {})) {
    out.push({
      slot: `areaSeo.${slug}`,
      text: [seo.title, seo.h1, seo.description, ...seo.faqs.flatMap((f) => [f.q, f.a]), ...seo.neighborLinks.map((l) => l.label)].join(' '),
    })
  }
  if (doc.guide) {
    const g = doc.guide
    out.push({
      slot: 'guide',
      text: [g.meta.title, g.meta.description, g.h1, g.intro, g.hubLead, ...g.faqs.flatMap((f) => [f.q, f.a]), ...g.links.map((l) => l.label)].join(' '),
    })
  }
  return out
}

function otherCityLeaks(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc)) return []
  const others = IVY_CITY_NAMES.filter((name) => name.toLowerCase() !== doc.city.toLowerCase())
  const out: QualityFinding[] = []
  for (const { slot, text } of allCopy(doc)) {
    for (const name of others) {
      const re = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      if (re.test(text)) {
        out.push({ slot, rule: 'other-city', detail: `mentions ${name}, another Ivy Cleans city`, blocking: false })
      }
    }
  }
  return out
}

function reviewClaims(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc)) return []
  if ((doc.ops?.reviews?.length ?? 0) > 0) return []
  const re = /\b(reviews?|testimonials?|star rating|five[- ]star|\d\.\d\s*stars?)\b/i
  const out: QualityFinding[] = []
  for (const { slot, text } of allCopy(doc)) {
    if (re.test(text)) {
      out.push({ slot, rule: 'review-claim', detail: 'claims reviews, but this city has none on file', blocking: false })
    }
  }
  return out
}

function nonstandardHours(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc)) return []
  const re =
    /\b(monday\s*[-–to]+\s*friday|mon\s*[-–]\s*fri|7\s*(am|a\.m\.)|24\s*\/\s*7|evenings?|after hours|weekdays only)\b/i
  const out: QualityFinding[] = []
  for (const { slot, text } of allCopy(doc)) {
    if (re.test(text)) {
      out.push({
        slot,
        rule: 'hours',
        detail: 'hours differ from the 8 AM–5 PM daily default',
        blocking: false,
      })
    }
  }
  return out
}

function longSentences(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc)) return []
  const out: QualityFinding[] = []
  for (const { slot, text } of allCopy(doc)) {
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const words = sentence.trim().split(/\s+/).filter(Boolean)
      if (words.length > 30) {
        out.push({
          slot,
          rule: 'long-sentence',
          detail: `sentence has ${words.length} words; keep sentences to 30 or fewer`,
          blocking: false,
        })
        break
      }
    }
  }
  return out
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function anchorChecks(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc)) return []
  const out: QualityFinding[] = []
  const counts = new Map<string, number>()
  const consider = (slot: string, anchor: string) => {
    const n = wordCount(anchor)
    if (n < 3 || n > 7) {
      out.push({
        slot,
        rule: 'anchor',
        detail: `anchor "${anchor}" is ${n} words; contextual anchors should be 3 to 7 words`,
        blocking: false,
      })
    }
    const key = anchor.trim().toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const [slot, links] of Object.entries(doc.links ?? {})) {
    for (const link of links) consider(slot, link.anchor)
  }
  for (const [slug, seo] of Object.entries(doc.areaSeo ?? {})) {
    for (const link of seo.neighborLinks) consider(`areaSeo.${slug}`, link.label)
  }
  for (const link of doc.guide?.links ?? []) consider('guide', link.label)
  for (const [anchor, count] of counts) {
    if (count > 2) {
      out.push({
        slot: 'links',
        rule: 'anchor',
        detail: `anchor "${anchor}" is reused ${count} times`,
        blocking: false,
      })
    }
  }
  return out
}

function areaSeoChecks(doc: CityContent): QualityFinding[] {
  if (isCloneCity(doc) || !doc.areaSeo) return []
  const out: QualityFinding[] = []
  const city = doc.city.toLowerCase()
  for (const suburb of doc.research.suburbs) {
    const seo = doc.areaSeo[suburb.slug]
    if (!seo) continue
    if (!seo.title.toLowerCase().includes(city)) {
      out.push({
        slot: `areaSeo.${suburb.slug}`,
        rule: 'area-seo',
        detail: `area title is missing the city name ${doc.city}`,
        blocking: false,
      })
    }
    if (!seo.h1.toLowerCase().includes(city)) {
      out.push({
        slot: `areaSeo.${suburb.slug}`,
        rule: 'area-seo',
        detail: `area H1 is missing the city name ${doc.city}`,
        blocking: false,
      })
    }
    const len = seo.description.length
    if (len < 135 || len > 155) {
      out.push({
        slot: `areaSeo.${suburb.slug}`,
        rule: 'area-seo',
        detail: `area meta description is ${len} characters; needs 135 to 155`,
        blocking: false,
      })
    }
  }
  return out
}

// every finding, blocking first; [] when clean
export function checkQuality(doc: CityContent): QualityFinding[] {
  const findings = [
    ...entityCoverage(doc.research.suburbs, doc.sections),
    ...bannedPhrases(doc.sections),
    ...slopPatterns(doc.sections),
    ...areaCode(doc),
    ...unknownPlaces(doc),
    ...otherCityLeaks(doc),
    ...reviewClaims(doc),
    ...nonstandardHours(doc),
    ...longSentences(doc),
    ...anchorChecks(doc),
    ...areaSeoChecks(doc),
  ]
  return [...findings].sort((a, b) => Number(b.blocking) - Number(a.blocking))
}
