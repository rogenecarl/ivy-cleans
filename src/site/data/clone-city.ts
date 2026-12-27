import type { CityContent } from '@/server/content/types'
import { cityKeyOf } from '@/server/content/interpolate'

/** Minneapolis stays on the ivycleans.com clone titles, H1s, headings, and copy. */
export function isMinneapolis(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'minneapolis'
}

export function isAustin(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'austin'
}

export function isAlexandria(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'alexandria'
}

export function isBowie(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'bowie'
}

export function isFrisco(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'frisco'
}

export function isDownersGrove(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'downers-grove'
}

export function isRioRancho(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'rio-rancho'
}

export function isMcKinney(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'mckinney'
}

export function isGoodyear(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'goodyear'
}

export function isRockwall(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'rockwall'
}

/** Drop a trailing nickname so long area names stay readable in titles. */
export function shortAreaName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim() || name
}

export const TITLE_MAX = 60

/** Keep the brand suffix when it fits; otherwise ship the query phrase alone. */
export function fitTitle(lead: string, max = TITLE_MAX): string {
  const branded = `${lead} | Ivy Cleans`
  if (branded.length <= max) return branded
  if (lead.length <= max) return lead
  return lead
}
