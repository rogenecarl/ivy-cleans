// The prompts: system prompts, structural examples, and one builder per model call.

import type { Facts } from '@/server/pipeline/facts'
import { type ResearchOutput, type Suburb } from '@/server/pipeline/schemas'
import { SEARCH_BUDGET } from '@/server/pipeline/model'
import { BANNED_PHRASES, SUBDIVISIONS_REQUIRED } from '@/server/content/quality'
import { isWritableArea } from '@/server/content/slots'
import { SERVICE_SLUGS, serviceBySlug } from '@/site/data/services/registry'
import type { ResearchSource } from '@/server/pipeline/sources'

// ── Shape examples: residential Minneapolis copy, used as structural models in the prompts ──

const MPLS_HERO_PARAGRAPHS = [
  'Ivy Cleans provides residential house cleaning in Minneapolis. We clean houses, condos, and rentals, and we work through kitchens, bathrooms, floors, and the dust that sits on trim, blinds, and ceiling fans. Our crew is local and insured. We wipe the surfaces that collect winter grit, clean the rooms you actually use, and leave the home ready to live in. If you want a recurring visit or a one-time clean, tell us about the house and we will quote the work.',
  'We keep the same standard on a small apartment and a large house. You hear from us about timing, what the visit includes, and anything in the home that needs a closer look. The work is the same either way: dust from the top of the room down, floors cleared of salt and grit, bathrooms cleaned where moisture sits. That is the job we do in Minneapolis, and it is the job we show up to do.',
]

const MPLS_SERVICE_INTRO = [
  'Ivy Cleans provides residential house cleaning in Minneapolis and nearby cities, including recurring visits, deep cleans, and move-out work. Our house cleaners bring their own products and equipment, and they match the cloth and the cleaner to wood, tile, or stone. People here keep full weeks, so we book weekly, every other week, monthly, or once, around the hours you are home. A condo downtown and a house on a quiet street get the same careful pass through the rooms that collect the most use.',
  'Dusting matters in Minneapolis because the long indoor season keeps windows shut while furnace air moves fine dust through every room. Pollen and grit ride in on shoes after the thaw. We dust from the top of the room down so that film does not settle back onto the furniture you just wiped.',
  'Vacuuming matters here because winter salt, sand, and slush come in on boots and sit in rugs and entry tile. Once the snow melts, that grit gets walked through the house. We vacuum floors, rugs, and the edges along baseboards so the dirt does not stay in the rooms you live in.',
  'Bathroom cleaning matters in Minneapolis because cold weather keeps showers closed up and moisture sits on grout, glass, and caulk. We scrub those surfaces, wipe fixtures, and clean the spots where soap and hard water collect. The room is left clean and dry enough for the family that uses it every day.',
  'Window cleaning matters here because winter film, road salt spray, and spring pollen dull the glass. We clean the panes, sills, and tracks so daylight comes through without a gray haze. A brighter room is the result you notice first.',
]

const MPLS_CARD_DUSTING =
  'Dusting is part of keeping a Minneapolis home clean through the long indoor season. Furnace air moves fine dust onto shelves, blinds, and ceiling fans while the windows stay shut, and spring pollen adds another layer once the thaw starts. Our dusting covers those surfaces from the top of the room down, so the rooms you live in stay clearer between visits.'

const MPLS_CARD_VACUUMING =
  'Vacuuming matters in Minneapolis because salt, sand, and slush come in on boots for months and settle into rugs, entry tile, and the edges of the floor. After the snow melts, that grit keeps moving through the house. Our vacuuming clears floors, rugs, and baseboard edges so the dirt does not stay where people walk.'

// ── System prompts ──

// shared prefix, byte-identical across stages for a future cache breakpoint
// The phrasings that mark copy as machine-written; interpolated into SYSTEM_BASE so prompt and checker agree.

export const SYSTEM_BASE = `You write website copy for Ivy Cleans, a local, insured residential house cleaning company. Each Ivy Cleans website serves one specific city, and you are writing that city's copy. Everything you write must read as though the people who actually clean houses in that city wrote it about their own city.

VOICE
- First person plural, always: "we", "our team", "our professional house cleaners". Speak to the reader as "you" and about "your home". Never "the customer", never "clients may wish to".
- Plain, specific, confident. The register of a good tradesperson explaining the job at your kitchen table. Not a brochure, not an advertisement, not a mission statement. Short sentences are fine. Say the concrete thing.
- Prefer a fact to an adjective. "Tile grout in a 2,400 square foot Cinco Ranch home takes our crew most of a morning" beats "we deliver exceptional results with meticulous attention to detail." A fact a resident recognises is worth more than any amount of praise.
- Contractions are welcome. Never open a paragraph with the city name followed by a comma, never open with a rhetorical question, and no exclamation marks.
- Full flowing paragraphs of real sentences. NEVER bullet points, NEVER headings, NEVER markdown, NEVER emoji. Every field you return is plain prose that will be dropped straight into a paragraph tag.
- The brand name is exactly "Ivy Cleans": capital I, capital C, no other spelling.
- Use the typographic apostrophe ’ (U+2019) in every contraction and possessive. Never the straight ASCII apostrophe '. Write it’s, the city’s, your family’s.
- American English, US spelling, and no British idiom.

RESIDENTIAL ONLY
- Ivy Cleans cleans homes. Write about houses, apartments, condos, and rentals. Never mention janitorial work, workplaces, offices, commercial cleaning, or business cleaning.

ANTI-SLOP
- Do not use em dashes or en dashes. Use a period, a comma, or a new sentence.
- Do not use "not just X, but Y", "not just X, Y", or "more than just" frames. Say the thing directly.
- Open the hero with a direct answer: plainly state that we provide residential house cleaning in this city and what the customer gets. No throat-clearing, no "thrilled to", and no scene-setting before the service.

BANNED: these phrasings are the tells that mark copy as machine-written. Using one fails the page:
${BANNED_PHRASES.map((p) => `  "${p}"`).join('\n')}
  "peace of mind" and "exceptional": at most once per page each.

SUBSTANCE: this is what separates a page worth reading from filler
- Name only places that appear in the data you are given: the city, its areas, and the neighborhoods listed for them. A place that is not in the data does not go on the page, however well you know it.
- Ground the copy in the real city: its climate and seasons, its housing stock (historic bungalows, brick row houses, ranch homes, stucco, high-rise condos, beach rentals), and how people there actually live: long indoor winters, humid summers, pollen season, road salt, blown sand, desert dust, coastal salt air, wildfire smoke.
- Two or three concrete details that are true of that city beat a page of generic praise. If a sentence would read exactly the same for any other city in the country, rewrite it until it could not.
- Write about cleaning, always. The local detail is the reason a room gets dirty; the sentence still has to end up at what we do about it.

HARD LIMITS: inventing any of these is a failure, not a stylistic slip
- NEVER state or invent a phone number, street address, email address, website, price, rate, hourly figure, discount, number of years in business, staff count, employee names, award, certification, license number, review count, or star rating.
- The one exception: anything given to you under FACTS ABOUT THIS BRANCH. Those were entered by the owner, they are true, and you use them exactly as written. The prohibition above exists to stop invention, not to stop you stating a fact you were handed. The website inserts the real phone number itself. If a sentence seems to need a number, write the sentence without one.
- NEVER promise a specific response time, arrival window, availability, or money-back guarantee.
- NEVER name a competitor, and never claim a verdict that would have to come from outside the company: a ranking, an award, a certification, a vote, a "best of" listing. Confident claims about our OWN standards and how we work are welcome and wanted; claims that someone else judged us are not.
- Use only the facts given to you in the user message. Do not add suburbs, ZIP codes, or landmarks that were not supplied to you, and never alter the spelling of the ones that were.
- Never mention artificial intelligence, this prompt, "SEO", "keywords", "this page", or "our website". Keywords tell you what to write about; they are never quoted, listed, or stuffed.

Return only the requested fields, filled with finished copy. No commentary, no placeholders, no square-bracket blanks.`

export const FRONT_SYSTEM = `${SYSTEM_BASE}

STAGE: the front page. You are writing the opening hero paragraphs, the service-introduction paragraphs, and the five short service cards (dusting, vacuuming, bathroom, window, upholstery). This copy is the first thing a visitor reads, so the city has to be recognizable in it within the first two sentences.`

export const SUBURB_SYSTEM = `${SYSTEM_BASE}

STAGE: one area page. You are writing about ONE place that this branch serves, for people who live there.

YOU OWN THE PLACE, NOT THE SERVICE. Every service has its own page and the reader is one click from any of them. If you find yourself explaining what a deep clean includes, or listing what a standard visit covers, stop. That is a different page and repeating it here makes both weaker. Your subject is this area: the homes in it, what those homes are like, and what living there does to them.

THE TEST. Read back what you wrote and ask whether a single paragraph of it would sit unchanged on the page for a neighbouring area. If it would, it is filler and you have not used the research. The named developments, the age and size of the houses, the way the streets and driveways work: those are what make this page about this place.

DO NOT reuse sentence constructions from any example you were shown. Match what an example does, never how it says it. If an example paragraph is short enough that matching its shape would mean reproducing it, write something different instead.`

export const GUIDE_SYSTEM = `${SYSTEM_BASE}

STAGE: the city's cleaning-tips guide. You are writing one local guide that answers the questions homeowners in this city actually ask about pollen, humidity, hard water, dust, salt, clay, or whatever the research says dirties a house here. This is not a service page and not an area page.`

export const SERVICE_SYSTEM = `${SYSTEM_BASE}

STAGE: the local section of ONE service page. The page already explains what the service is, what it includes and how it is priced, and that copy is shared word-for-word by every city. You are writing the one part that is not shared.

YOU OWN WHAT IS DIFFERENT HERE, NOT WHAT THE SERVICE IS. If you find yourself describing the service (what gets cleaned, what is included, how long it takes in general), stop. That is the copy above you on the same page, and repeating it makes both weaker. Your subject is this city: what its homes, its weather, or the way people live in it changes about doing this particular job.

THE TEST. Read back what you wrote and ask whether it would sit unchanged on the same service page for a different city. If it would, you have not used the research and it is filler.

An honest short answer beats a padded long one. If the conditions genuinely do not change how this service is done here, say so plainly and stop.`

// structuring call: findings -> ResearchSchema. Not on SYSTEM_BASE: it writes no copy.
export const RESEARCH_STRUCTURE_SYSTEM = `You convert a block of local-market research findings into strict JSON.

You are a transcriber, not a researcher and not a writer. Every area name, subdivision, ZIP code and local condition you output must appear in the findings text you are given. Do not add entries from your own knowledge, do not correct or "improve" spellings, and do not guess at a ZIP code or a development name that is not written in the findings. If the findings contain fewer items than requested, return fewer items — a short accurate list is correct, an invented one is not. An empty subdivisions array for an area is a valid and useful answer.

Drop anything the findings themselves flag as uncertain, disputed, or out of the service area, and drop any phone number, street address or business name that wandered into the findings — those fields do not exist in this output.

Every item carries sources: the S-numbers from the SOURCES list at the end of the findings whose quoted lines state it. An item no source states is left out entirely; never attach a source that does not mention the item.

Mark a condition copySafe: false when it is background for deciding whether to work a market rather than something a cleaning company would ever print: household income, poverty, crime, flood risk, property values. Everything about climate, weather, housing construction and what dirties a home is copySafe: true.`

// fact check: one claim at a time against the lines quoted from its own sources. Not on SYSTEM_BASE: it writes no copy.
export const FACT_CHECK_SYSTEM = `You check research claims about a city against the source text they came from.

For each claim you get its id, what it says, and the exact lines quoted from the web pages it was taken from. Judge ONLY from those quoted lines — not from your own knowledge of the place, and not from what seems likely.

- supported: the quoted lines state the claim (a named place appears as a place in that area or city; a description matches what the lines say).
- unclear: the lines mention something related but do not actually state the claim, or the place they name could be somewhere else.
- contradicted: the lines say something incompatible (the place is in another city or state, the description is the opposite).

Give one verdict per claim id, with a reason of one short sentence a non-technical operator can read.`

// ── Prompt builders ──


// the operator's market facts, or '' — facts the model must use, as given
function opsBlock(facts: Facts): string {
  const o = facts.ops
  if (!o) return ''
  const lines: string[] = []
  if (o.servingSince) lines.push(`- We have served ${facts.city} since ${o.servingSince}. Say it once, plainly.`)
  if (o.crewLead) lines.push(`- The crew here is led by ${o.crewLead}. Use the first name once, naturally. Never invent a surname.`)
  if (o.crewSize) lines.push(`- The crew is ${o.crewSize} people.`)
  if (o.homesCleaned) lines.push(`- We have cleaned ${o.homesCleaned.toLocaleString()} homes in this market. Use the number as written; do not round it up.`)
  if (o.reviews?.length) {
    lines.push('- Real reviews from customers in this market. Quote at most two, VERBATIM, attributed by first name and area:')
    for (const r of o.reviews) lines.push(`    "${r.quote}" (${r.firstName}, ${r.area})`)
  }
  if (lines.length === 0) return ''
  return `\nFACTS ABOUT THIS BRANCH: every one of these is true, and you must use each one that appears here. Do not embellish them, do not round them, and do not invent a companion fact to sit beside them.\n${lines.join('\n')}\n`
}


function numberedExample(paragraphs: string[]): string {
  return paragraphs.map((p, i) => `${i + 1}. ${p}`).join('\n\n')
}

// Research is three passes. City-wide first (it feeds every page and was the part that ran out of searches),
// then the area list, then one short pass per area. Keywords come from DataForSEO, not from research.

function searchBudgetLine(n: number): string {
  return `You have ${n} web searches for this task, no more. Run them ONE AT A TIME and read each result before choosing the next; a batch fired at once is rejected. When the tool reports the limit is reached, do not try again — write up what you have found so far.`
}

/** Pass 1: the city as a whole — climate, housing stock, what dirties a home. */
export function buildMetroResearchPrompt(facts: Facts): string {
  return `Research ${facts.city}, ${facts.stateName} for a residential cleaning company that serves it. Search the web and report what you find. Everything you report must come from the pages you searched — never from memory or plausible reconstruction. If the web results do not support an item, leave it out and say so.

${searchBudgetLine(SEARCH_BUDGET.metro)}
${opsBlock(facts)}
Report HOUSING AND LOCAL CONDITIONS for ${facts.city} as a whole: the climate and its seasons, the dominant housing stock and typical age and construction of homes, the usual flooring and foundation type, and any local condition that dirties a house — road salt, humidity and mold, hard water, pollen, desert dust, blowing sand, coastal salt air, wildfire smoke, year-round air conditioning.

  For every condition you report, say what it MEANS for cleaning a home. "Humid subtropical climate" on its own is not useful; "humidity keeps bathrooms damp enough that grout and shower glass discolour faster than owners expect" is.

  Report income, poverty, flood or crime data ONLY if it is relevant to whether this is a workable market, and mark anything of that kind clearly as background — it will never appear on the website.

Do NOT research or report phone numbers, street addresses, business names, prices, or contact details of any kind — those are supplied separately and anything you found would be wrong.`
}

/** Pass 2: the areas, and which of them border which. */
export function buildAreasResearchPrompt(facts: Facts): string {
  return `Research the areas a residential cleaning company based in ${facts.city}, ${facts.stateName} would realistically serve. Search the web and report what you find. Everything you report must come from the pages you searched — never from memory. If the web results do not support an item, leave it out.

${searchBudgetLine(SEARCH_BUDGET.areas)}
${opsBlock(facts)}
AREAS — 8 to 10 real, named places: the surrounding suburbs and the well-known neighborhoods inside the city itself. Prefer places with actual residential housing and enough households to be worth a page. Give each one exactly as it is normally written locally (including any "St." / "Mt." / directional prefix), note roughly where it sits relative to ${facts.city}, and name the two to four OTHER areas from your list it borders or sits next to — the site links neighbouring area pages to each other, and only real adjacency counts.

These must be places of the same KIND — municipalities and recognised neighborhoods. A named housing development inside one of them is NOT a separate area. Cinco Ranch is part of Katy, not a peer of Katy.

Do NOT report phone numbers, street addresses, business names, prices, or contact details.`
}

/** Pass 3, once per area: its subdivisions, housing and conditions. */
export function buildAreaResearchPrompt(facts: Facts, area: string, allAreas: readonly string[]): string {
  const others = allAreas.filter((a) => a !== area)
  return `Research ${area}, an area near ${facts.city}, ${facts.stateName}, for a residential cleaning company that serves it. Search the web and report what you find. Everything you report must come from the pages you searched — never from memory or plausible reconstruction. If the web results do not support an item, say so plainly.

${searchBudgetLine(SEARCH_BUDGET.area)}

Report three things about ${area} only.

(1) SUBDIVISIONS AND DEVELOPMENTS — the named residential subdivisions, master-planned communities or distinct neighborhoods within ${area} that a resident would recognise. Aim for 3 to 6. These are the most useful facts in this brief, and the easiest to get wrong: report only names you actually found on a page. If you cannot find real ones, say so — an area with no subdivisions found is a useful finding, and an invented development name is the worst possible outcome.

(2) HOUSING — what the homes in ${area} are like: when they were built, roughly how large, whether they sit in master-planned communities with HOAs or on older streets.

(3) LOCAL CONDITIONS — anything specific to ${area} that affects how a house gets dirty or how a cleaning crew reaches it (gated communities, lakefront grit, new construction dust, mature tree canopy). For each, say what it MEANS for cleaning a home.

${others.length ? `The other areas this branch serves are ${others.join(', ')}. If a page says which of these ${area} borders, note it.` : ''}

Do NOT report phone numbers, street addresses, business names, prices, or contact details.`
}

/** The findings of all passes as one document, in the lettered order the structuring pass expects. */
export function composeFindings(
  parts: { metro: string; areas: string; perArea: Record<string, string> },
  sources: readonly ResearchSource[],
): string {
  const areaSections = Object.entries(parts.perArea)
    .map(([name, text]) => `## ${name}\n${text}`)
    .join('\n\n')
  const findings = `# (c) part 1 — CITY-WIDE HOUSING AND CONDITIONS\n${parts.metro}\n\n# (a) AREAS\n${parts.areas}\n\n# (b) and (c) part 2 — PER AREA: subdivisions, housing, conditions\n${areaSections}`
  if (sources.length === 0) return findings
  const list = sources
    .map((s) => [`${s.id} · ${s.title} · ${s.url}`, ...s.quotes.map((q) => `  "${q}"`)].join('\n'))
    .join('\n')
  return `${findings}\n\n# SOURCES\n${list}`
}

// findings -> ResearchSchema. No supplied keywords: the model derives them. A list: it uses that list.
export function buildResearchStructuringPrompt(
  findings: string,
  facts: Facts,
  keywords: readonly string[]
): string {
  const keywordsSection =
    keywords.length === 0
      ? 'keywords — return an empty array. Search phrases come from a separate source, never from these findings.'
      : `keywords — use exactly this list, unchanged. It comes from search-volume data, not from the findings:\n${keywords.map((k) => `  ${k}`).join('\n')}`

  return `Below are research findings for ${facts.city}, ${facts.stateName}. Convert them into the required JSON.

EVERY ARRAY, ALL OF THEM. The findings are written in lettered parts and every part has somewhere to go: (a) and (b) become suburbs and their subdivisions, (c) becomes housingCharacter plus the two condition arrays. Work through the findings part by part and fill each array from its part. A field left empty because you stopped reading is the one failure this task can produce — you are transcribing, and everything present in the findings must come out the other side.

Each area, subdivision, housing description, condition and ZIP code is an object with a sources array of S-numbers (e.g. ["S2", "S5"]). The findings mark cited statements with [S#].

suburbs — one entry per real AREA named in the findings (aim for the 8 to 12 they contain). A named subdivision inside an area is never its own entry; it goes in that area's subdivisions array. Each entry has:
  name: the place name exactly as the findings write it, e.g. "St. Louis Park", "Sugar Land".
  slug: that name lowercased, with spaces and punctuation replaced by single hyphens — "St. Louis Park" gives "st-louis-park". Nothing else: no prefix, no suffix. Unique, lowercase, a-z 0-9 and hyphens only.
  subdivisions: { name, sources } for each named development and neighborhood the findings place inside this area. Empty array if the findings name none — do not fill it from your own knowledge.
  housing: { text, sources } — text is one or two sentences from the findings on what the homes there are like — era, size, construction, whether they sit in master-planned communities.
  conditions: the local conditions the findings give for THIS area specifically, each with what it means for cleaning.
  neighbors: the two to four OTHER areas from this same suburbs list that the findings say border or sit next to this one, by their exact names. Only areas that are entries in this list; empty array if the findings give no sense of where it sits.

conditions — the METRO-WIDE conditions, the ones true across ${facts.city} rather than of one area. The findings report these in part (c), the first half, before the per-area breakdown. Each needs its condition, its cleaning implication, and its copySafe flag.
  This array is separate from the per-area conditions above and is NOT optional when the findings contain metro-wide material. Climate, humidity, seasons, air conditioning, pollen, hard water, road salt, dust, the dominant construction and flooring of the metro — all of it belongs here.
  Returning [] tells every downstream page that ${facts.city} has no city-wide character. If the findings genuinely contain none, return [] — but re-read part (c) first, because the brief asks for it explicitly and its absence is unusual.

${keywordsSection}

FINDINGS
${findings}`
}

/** One area only: housing, subdivisions and conditions stay on this suburb, never a neighbour's. */
export function buildAreaStructuringPrompt(
  findings: string,
  facts: Facts,
  area: string,
  allAreas: readonly string[],
): string {
  const others = allAreas.filter((a) => a !== area)
  return `Below are research findings for ${area}, an area served from ${facts.city}, ${facts.stateName}. Convert ONLY this area into the required JSON.

Transcribe this area. Do not copy housing, subdivisions or conditions that the findings place in a different area${others.length ? ` (${others.join(', ')})` : ''}. A named subdivision inside ${area} goes in subdivisions, never as its own suburb.

name: the place name exactly as the findings write it.
slug: that name lowercased, with spaces and punctuation replaced by single hyphens. Nothing else: no prefix, no suffix.
sources: S-numbers whose quoted lines state this area.
subdivisions: { name, sources } for each named development the findings place inside ${area}. Empty array if none.
housing: { text, sources } — one or two sentences on what the homes in ${area} are like. Empty text if the findings give none.
conditions: local conditions specific to ${area}, each with what it means for cleaning.
neighbors: the two to four OTHER areas from this list that the findings say border ${area}: ${allAreas.join(', ')}. Empty array if unknown.

FINDINGS
${findings}`
}

/** City-wide slice after every area has been structured: metro conditions, ZIPs, keywords. */
export function buildCityStructuringPrompt(findings: string, facts: Facts, keywords: readonly string[]): string {
  const keywordsSection =
    keywords.length === 0
      ? 'keywords — return an empty array. Search phrases come from a separate source, never from these findings.'
      : `keywords — use exactly this list, unchanged. It comes from search-volume data, not from the findings:\n${keywords.map((k) => `  ${k}`).join('\n')}`

  return `Below are research findings for ${facts.city}, ${facts.stateName}. Convert the CITY-WIDE material into the required JSON. Do not emit suburbs: each area was structured on its own so its housing stays with that area.

conditions — the METRO-WIDE conditions, the ones true across ${facts.city} rather than of one area. Climate, humidity, seasons, air conditioning, pollen, hard water, road salt, dust, the dominant construction and flooring of the metro. Each needs its condition, its cleaning implication, its copySafe flag, and sources.

zips — ZIP codes the findings name for this service area, each with sources. Empty array if none.

${keywordsSection}

FINDINGS
${findings}`
}

/** Front page: hero paragraphs, service intro, five cards. */
export function buildFrontPrompt(facts: Facts, research: ResearchOutput): string {
  const suburbList = research.suburbs.map((s) => s.name).join(', ')
  // omit an empty section: a bare header invites invention
  const keywordSection =
    research.keywords.length === 0
      ? ''
      : `\nSEARCH PHRASES people here use to find a cleaner. Write copy that would genuinely answer these searches. Never quote or list them:\n${research.keywords.map((k) => `- ${k}`).join('\n')}\n`

  return `Write the front-page copy for the Ivy Cleans website serving ${facts.city}, ${facts.stateName}.
${opsBlock(facts)}
${keywordSection}
AREAS this branch serves, for your awareness only. Do not list them in this copy, they have their own section on the page:
${suburbList}

Produce three things.

1. heroParagraphs: exactly 5 paragraphs, following this arc, one paragraph per step:
   1) Direct answer: plainly state that we provide residential house cleaning in ${facts.city} and what the customer gets: a local, insured crew, the rooms and surfaces we clean, and a home left ready to live in. No throat-clearing. Roughly 80 to 110 words.
   2) Confidence: why our work in ${facts.city} stands up to scrutiny: effort, clear communication, results, the same standard on every job regardless of size. Roughly 70 to 90 words.
   3) Three questions a homeowner in ${facts.city} might actually be asking themselves, about their own house, their schedule, or one specific room, one sentence each, in a single paragraph. Under 35 words in total. Every question must be one this city's conditions make likely; a question that could be asked anywhere is wrong here.
   4) One sentence: call our professional house cleaning company today and request a quote.
   5) One sentence: call Ivy Cleans today and get an estimate. Similar in spirit to paragraph 4 but not a repeat of its wording.

   STRUCTURAL EXAMPLE: this is the Minneapolis version of the first two of these paragraphs. Match its SHAPE, its paragraph lengths and its rhythm; never copy its sentences, and never carry over a Minneapolis detail. This shows the length and structure only. Its voice is not the target, the VOICE section above is. Paragraph 3 is deliberately NOT shown: every city that saw the Minneapolis questions wrote the same three.
${numberedExample(MPLS_HERO_PARAGRAPHS)}

   Paragraphs 4 and 5 are one sentence each, so there is no shape left to imitate once you match it. Write them to the spec in steps 4 and 5 above: a direct call to action, then a request for a quote or estimate close in spirit to it but not a repeat of its wording. Do not imitate a sample sentence for either.

2. serviceIntro: exactly 5 paragraphs:
   1) An overview: residential house cleaning in ${facts.city} and nearby areas, including recurring visits, deep cleans, and move-out work; our experienced house cleaners, quality products and equipment, and flexible scheduling for busy people. Roughly 80 to 100 words.
   2) Dusting, tied to something specific about ${facts.city}: what puts dust and allergens into homes there. 35 to 55 words.
   3) Vacuuming, tied to how the seasons and daily life in ${facts.city} bring dirt onto floors and carpets. 35 to 55 words.
   4) Bathroom cleaning, tied to the local climate (humidity, damp, hard water, whatever is true there) and ending on germs, safety and a healthy space. 35 to 55 words.
   5) Window cleaning, tied to what actually dirties windows in ${facts.city}, ending on a brighter home. 35 to 55 words.

   STRUCTURAL EXAMPLE: the Minneapolis version of these five paragraphs. Note how each one names a real local condition and then turns to the service. Match the shape, never the sentences. This shows the length and structure only. Its voice is not the target, the VOICE section above is.
${numberedExample(MPLS_SERVICE_INTRO)}

3. cards: one self-contained paragraph for each of the five services, 55 to 75 words each: dusting, vacuuming, bathroom, window, upholstery. Each card names the service, gives the reason it matters specifically in ${facts.city} (climate, housing, how people live), and closes on what our service delivers for the reader's home. These cards sit beside the paragraphs above on the same page. They must cover the same ground WITHOUT reusing their sentences or phrasing.

   STRUCTURAL EXAMPLES: the Minneapolis dusting and vacuuming cards. Match their length and construction; write entirely different sentences, and carry over no Minneapolis detail. This shows the length and structure only. Its voice is not the target, the VOICE section above is.
   dusting: ${MPLS_CARD_DUSTING}
   vacuuming: ${MPLS_CARD_VACUUMING}

   Note that the real Minneapolis card and its matching intro paragraph overlap heavily. Yours must not. The two sit on one page and a reader sees both.`
}

const EXEMPLAR_LOCAL =
  'Gulf humidity keeps bathrooms and closets damp enough for mildew to settle in, the air conditioning runs nearly year round and pushes dust through every room, and spring oak pollen coats windowsills and blinds.'

// One area page: intro, homes, local. Area conditions first, then metro; both filtered to copySafe.
export function buildSuburbPrompt(
  facts: Facts,
  research: ResearchOutput,
  suburb: Suburb
): string {
  // the homes paragraph needs at least three subdivisions; the gate should have skipped this
  if (!isWritableArea(suburb)) {
    throw new Error(
      `cannot write the area page for "${suburb.name}": no subdivisions were researched for it, and the homes paragraph must name real ones rather than invent one. The uniqueness gate should have dropped this area before it reached generation.`
    )
  }

  // ask for what exists: 'at least three' over two invites inventing the third
  const nameCount = numberWord(Math.min(SUBDIVISIONS_REQUIRED, suburb.subdivisions.length))

  const safe = suburb.conditions.filter((c) => c.copySafe)
  const metroSafe = research.conditions.filter((c) => c.copySafe)
  const conditionLines = [...safe, ...metroSafe]
    .map((c) => `- ${c.condition}: ${c.implication}`)
    .join('\n')

  const siblings = research.suburbs
    .filter((s) => s.slug !== suburb.slug)
    .map((s) => s.name)
    .join(', ')

  const neighborLines = (suburb.neighbors ?? [])
    .map((slug) => research.suburbs.find((s) => s.slug === slug))
    .filter((s): s is Suburb => s !== undefined)
    .map((s) => `- ${s.slug}: ${s.name}`)
    .join('\n')
  const neighborsSection =
    neighborLines === ''
      ? ''
      : `\n\nNEIGHBOURING AREAS, each with its slug. Write one link label per neighbour, 3 to 7 words, naming that neighbour. Do not reuse a label:\n${neighborLines}`

  // omit an empty section: a bare header invites invention
  const housingSection =
    suburb.housingCharacter.trim() === ''
      ? ''
      : `\n\nWHAT THE HOMES HERE ARE LIKE:\n${suburb.housingCharacter}`

  const conditionsSection =
    conditionLines === ''
      ? ''
      : `\n\nLOCAL CONDITIONS, and what each one means for cleaning a house. The ones listed first are specific to ${suburb.name}; the rest are true across ${facts.city}. Lead with the specific ones:\n${conditionLines}`

  return `Write the area-page copy for ${suburb.name}, which this ${facts.city} branch serves.
${opsBlock(facts)}
NAMED DEVELOPMENTS AND NEIGHBORHOODS in ${suburb.name}. Use at least ${nameCount} of these by name. Use only these. Never add one:
${suburb.subdivisions.map((s) => `- ${s}`).join('\n')}${housingSection}${conditionsSection}

OTHER AREAS this branch serves, each with its own page. Do NOT write anything that would sit equally well on one of theirs:
${siblings}${neighborsSection}

Produce the area page.

1. intro: 60 to 90 words. That we clean homes in ${suburb.name}, and one concrete thing about the place that shapes the work. Do not open with the area name followed by a comma. Do not open with a question.

2. homes: 90 to 130 words. What the houses in ${suburb.name} are actually like, naming at least three of the developments above, and what that means for cleaning them: the size of the rooms, the flooring, the age of the fittings, whether these are newer builds or older streets. A reader who lives there should recognise their own house.

3. local: 90 to 130 words. The conditions above, turned into cleaning. What gets into these homes, where it settles, and what we do about it. Lead with what is specific to ${suburb.name} before anything that is true of ${facts.city} generally.

   STRUCTURAL EXAMPLE: note only the movement, condition to what it does indoors to the cleaning. Write entirely different sentences and carry over no Houston detail:
   ${EXEMPLAR_LOCAL}

4. links: up to three phrases you have ALREADY WRITTEN in the three paragraphs above that naturally describe a service this branch offers. For each, give the paragraph it sits in (intro, homes or local), the phrase word for word as it appears there, and the service it belongs to, one of: ${SERVICE_SLUGS.join(', ')}. Three to seven words, at most sixty characters, and it must read as something a reader would click. Do not write a phrase in order to link it. If nothing fits, return an empty list.

5. title: the page title lead, including ${facts.city}. Example shape: "House Cleaning in ${suburb.name} ${facts.city}". Do not add the brand name.

6. h1: the heading place line, including ${facts.city}. Example shape: "${suburb.name} ${facts.city}" or "${suburb.name}, ${facts.state}".

7. description: one unique meta description of 135 to 155 characters. Name ${suburb.name} and ${facts.city}. End with a complete sentence. Do not mention reviews, ratings, prices, or hours other than 8 AM to 5 PM daily.

8. neighborLinks: one { slug, label } per neighbouring area listed above. The slug must match. The label is 3 to 7 words and names the neighbour. Empty list if no neighbours were listed.

9. faqs: exactly four local questions and answers about cleaning a home in ${suburb.name}. Each answer is two or three sentences, each sentence at most 30 words. Do not invent reviews, prices, or a phone number.`
}

/** City-wide cleaning-tips guide: pollen, humidity, hard water, and the visit that matches. */
export function buildGuidePrompt(facts: Facts, research: ResearchOutput): string {
  const conditionLines = research.conditions
    .filter((c) => c.copySafe)
    .map((c) => `- ${c.condition}: ${c.implication}`)
    .join('\n')
  const conditionsSection =
    conditionLines === ''
      ? ''
      : `\n\nLOCAL CONDITIONS in ${facts.city}, with what each one means for cleaning:\n${conditionLines}`
  const areaNames = research.suburbs.map((s) => s.name)
  const areasSection =
    areaNames.length === 0 ? '' : `\n\nAREAS this branch serves:\n${areaNames.join(', ')}`

  return `Write the /cleaning-tips guide for the Ivy Cleans website serving ${facts.city}, ${facts.stateName}.
${opsBlock(facts)}${conditionsSection}${areasSection}

This guide answers the questions homeowners in ${facts.city} ask about what dirties a house here, then points them to the residential visit that matches. We clean homes only. Hours are 8 AM to 5 PM daily. Do not mention reviews unless FACTS ABOUT THIS BRANCH listed real ones. Do not name any other Ivy Cleans city.

Produce:
1. title: the page title, including ${facts.city}. Do not add the brand name.
2. description: a meta description of 135 to 155 characters.
3. h1: the page heading, including ${facts.city}.
4. intro: two or three sentences introducing the local conditions.
5. hubLead: a short line for the areas hub, starting with "For ".
6. faqs: six local questions and answers. Each answer is two to four sentences, each sentence at most 30 words.
7. links: exactly four items, one for each target: standard-cleaning, deep-cleaning, cleaning-services, book-now. Each label is 3 to 7 words.`
}

/** Prompts read as prose to the model, so a small count is spelled out. */
function numberWord(n: number): string {
  return ['zero', 'one', 'two', 'three'][n] ?? String(n)
}

// The local section of one service page — the one per-city paragraph. Capped at two metro conditions:
// without the cap all six pages covered the same four. Throws for the bespoke move-out slug.
export function buildServiceLocalPrompt(
  facts: Facts,
  research: ResearchOutput,
  slug: string
): string {
  const entry = serviceBySlug(slug)
  if (entry === undefined || entry.kind !== 'template') {
    throw new Error(
      `cannot write a local section for "${slug}": it is not a service that renders through the shared template, so nothing would ever display the result.`
    )
  }

  const conditionLines = research.conditions
    .filter((c) => c.copySafe)
    .map((c) => `- ${c.condition}: ${c.implication}`)
    .join('\n')

  // omit an empty section: a bare header invites invention
  const conditionsSection =
    conditionLines === ''
      ? ''
      : `\n\nLOCAL CONDITIONS in ${facts.city}, with what each one means for cleaning:\n${conditionLines}`

  const areaNames = research.suburbs.map((s) => s.name)
  const areasSection =
    areaNames.length === 0
      ? ''
      : `\n\nAREAS this branch serves, for reference. Name one only where it genuinely belongs in the sentence:\n${areaNames.join(', ')}`

  return `Write the "In ${facts.city}" section for the ${entry.name} page.
${opsBlock(facts)}
The page already explains what ${entry.name} is, what is included, and how it is priced. That copy is fixed and shared by every city. Do not repeat any of it.

Your section answers one question: what is different about ${entry.name} in ${facts.city} specifically, because of the homes here, the climate, or how people live?${conditionsSection}${areasSection}

90 to 130 words. Use AT MOST TWO of the conditions above, the two that change THIS job most, and ignore the rest. Lead with the more specific of the two.

Working through every condition on the list is what makes six service pages read the same: they all get the same list, and only the service is different. The reader came for one service, not a weather report.

If none of the conditions genuinely change how this service is done here, say so plainly in two sentences rather than padding. "A move-out clean in ${facts.city} is the same job as anywhere; what changes is…" is an honest and useful paragraph, and a better one than three sentences of filler.

links: up to two phrases you have already written above that name one of the areas listed, each with that area's name exactly as listed. The phrase must appear word for word in your paragraph and contain the area name. If none, return an empty list.`
}

/** One area's (or the city-wide) claims with the quoted lines of each claim's sources. */
export function buildFactCheckPrompt(
  facts: Facts,
  claims: ReadonlyArray<{ id: string; kind: string; text: string; area: string | null; sources: readonly string[] }>,
  sources: readonly ResearchSource[],
  areaName: string | null,
): string {
  const byId = new Map(sources.map((s) => [s.id, s]))
  const blocks = claims.map((c) => {
    const quoted = c.sources
      .map((id) => byId.get(id))
      .filter((s): s is ResearchSource => s !== undefined)
      .map((s) => `  From "${s.title}":\n${s.quotes.map((q) => `    "${q}"`).join('\n')}`)
      .join('\n')
    return `- id: ${c.id}\n  ${c.kind}: ${c.text}\n${quoted || '  (no quoted lines)'}`
  })
  const where = areaName ? `${areaName}, an area served from ${facts.city}, ${facts.stateName}` : `${facts.city}, ${facts.stateName} as a whole`
  return `These claims are about ${where}. Check each one.\n\n${blocks.join('\n\n')}`
}
