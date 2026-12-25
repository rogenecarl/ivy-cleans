// Meta descriptions cut from generated copy: whole sentences while they fit in ~155 chars, else a word-boundary cut with an ellipsis.
export const META_DESCRIPTION_MAX = 155
export const META_DESCRIPTION_MIN = 135

// sentence ends at [.!?] + whitespace, except after abbreviations ("St. Louis Park")
const ABBREVIATIONS = /\b(?:St|Mt|Ft|Dr|Mr|Mrs|Ms|No|vs|Ste|Ave|Blvd)\.$/

function sentences(text: string): string[] {
  const out: string[] = []
  let current = ''
  for (const piece of text.split(/(?<=[.!?])\s+/)) {
    current = current ? `${current} ${piece}` : piece
    if (ABBREVIATIONS.test(current)) continue
    out.push(current)
    current = ''
  }
  if (current) out.push(current)
  return out
}

export function firstSentence(text: string): string {
  return sentences(text.replace(/\s+/g, ' ').trim())[0] ?? ''
}

export function frontPageMeta(c: { city: string; state: string }): { title: string; description: string } {
  if (c.city === 'Minneapolis') {
    return {
      title: `House Cleaning Services in ${c.city}, ${c.state} | Ivy Cleans`,
      description: metaDescription(
        `Ivy Cleans provides house cleaning, deep cleaning, and recurring home cleaning in ${c.city}, ${c.state}, plus apartment cleaning for condos and rentals.`,
      ),
    }
  }
  return {
    title: `House Cleaning in ${c.city}, ${c.state} | Ivy Cleans`,
    description: metaDescription(
      `Ivy Cleans provides house cleaning in ${c.city}, ${c.state}, including recurring, deep, and move-out visits for homes, condos, and rentals. Request a quote.`,
    ),
  }
}

/** Complete suburb snippet: never ellipsized, always names the suburb, stays inside the SERP window. */
export function suburbMetaDescription(name: string, state: string, localHook?: string): string {
  const hook = localHook?.replace(/\s+/g, ' ').trim()
  const candidates = [
    hook
      ? `House cleaning in ${name}, ${state} for ${hook}. Recurring, deep, and move-out visits from Ivy Cleans. Request a quote.`
      : '',
    `House and home cleaning services in ${name}, ${state}. Ivy Cleans books recurring, deep, and move-out cleans for local homes. Request a quote today.`,
    `House cleaning in ${name}, ${state}. Ivy Cleans books recurring, deep, and move-out cleaning for local homes. Request a free quote today.`,
    `House cleaning services in ${name}, ${state} from Ivy Cleans. Recurring, deep, and move-out visits for local homes. Request a free quote today.`,
  ].filter(Boolean)

  const fit = candidates.find(
    (text) => text.length >= META_DESCRIPTION_MIN && text.length <= META_DESCRIPTION_MAX && /[.!?]$/.test(text),
  )
  if (fit) return fit

  // Last resort stays a complete sentence even if a future suburb name is unusually long.
  const compact = `House cleaning in ${name}, ${state}. Recurring, deep, and move-out visits from Ivy Cleans. Request a quote today.`
  return compact.length <= META_DESCRIPTION_MAX ? compact : `House cleaning in ${name}, ${state}. Book recurring, deep, or move-out cleaning with Ivy Cleans.`
}

export function metaDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean

  let out = ''
  for (const sentence of sentences(clean)) {
    const next = out ? `${out} ${sentence}` : sentence
    if (next.length > max) break
    out = next
  }
  if (out) return out

  // The first sentence alone is over the limit: cut at the last word boundary
  // that leaves room for the ellipsis, and never end on punctuation.
  const cut = clean.slice(0, max - 1)
  const boundary = cut.lastIndexOf(' ')
  return `${cut.slice(0, boundary > 0 ? boundary : cut.length).replace(/[,;:\-–—]+$/, '')}…`
}
