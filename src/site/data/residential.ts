import type { CityContent } from '@/server/content/types'
import { cityKeyOf } from '@/server/content/interpolate'

const COMMERCIAL = /\b(commercial|janitorial|offices?|office upkeep|home or business)\b/i

/** Orlando sells residential cleaning only. Rewrite leftover commercial claims from generated copy. */
export function residentialCopy(c: Pick<CityContent, 'city'>, text: string): string {
  if (cityKeyOf(c) !== 'orlando') return text
  const rewritten = text
    .replace(/\bhomes and offices\b/gi, 'homes')
    .replace(/\s*We handle janitorial work for local businesses too, on whatever schedule suits your building\./gi, '')
    .replace(/\bcommercial and office upkeep\b/gi, 'apartment and condo cleaning')
    .replace(/\bHome or business, call\b/gi, 'Call')
    .replace(/\s+/g, ' ')
    .trim()
  if (!COMMERCIAL.test(rewritten)) return rewritten
  return rewritten
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !COMMERCIAL.test(sentence))
    .join(' ')
    .trim()
}

export function residentialParagraphs(c: Pick<CityContent, 'city'>, paragraphs: string[]): string[] {
  return paragraphs.map((paragraph) => residentialCopy(c, paragraph)).filter(Boolean)
}
