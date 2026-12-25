import type { CityContent } from '@/server/content/types'
import { cityKeyOf } from '@/server/content/interpolate'

const COMMERCIAL = /\b(commercial|janitorial|offices?|office upkeep|home or business)\b/i

/** Minneapolis keeps the live clone's commercial lines. Every other city sells residential cleaning only. */
export function residentialCopy(c: Pick<CityContent, 'city'>, text: string): string {
  if (cityKeyOf(c) === 'minneapolis') return text
  const rewritten = text
    .replace(/\bhomes and offices\b/gi, 'homes')
    .replace(/\s*We handle janitorial work for local businesses too, on whatever schedule suits your building\./gi, '')
    .replace(/\bhouse cleaning and janitorial services\b/gi, 'house cleaning services')
    .replace(/\bjanitorial services\b/gi, 'house cleaning services')
    .replace(/\bcommercial and office upkeep\b/gi, 'apartment and condo cleaning')
    .replace(/\bresidential cleaning, commercial cleaning, regular office upkeep and recurring maid service\b/gi, 'recurring house cleaning, deep cleaning, and move-out cleaning')
    .replace(/\bHome or business, call\b/gi, 'Call')
    .replace(/\bFor your home or your business, call\b/gi, 'Call')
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
