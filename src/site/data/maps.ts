import type { CityContent } from '@/server/content/types'
import { realAddress } from '@/server/content/interpolate'

// Whole-city view: Orlando's municipal limits fit at this zoom without dropping to a street.
const CITY_MAP_ZOOM = 11

function googleEmbed(query: string, zoom?: number): string {
  const z = zoom === undefined ? '' : `&z=${zoom}`
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}${z}&output=embed`
}

/** True when this city opted in to a city-level map with no street pin. */
export function wantsCityMap(c: Pick<CityContent, 'ops'>): boolean {
  return c.ops?.cityMap === true
}

export function mapTitle(c: Pick<CityContent, 'city' | 'state' | 'ops'>, fallback: string): string {
  return wantsCityMap(c) ? `Map of ${c.city}, ${c.state}` : fallback
}

// A city's stored embed when it has one (Minneapolis), else a city-level embed when opted in,
// else a Google embed of its street address, else none.
export function mapSrc(c: CityContent, which: 'front' | 'home' | 'contact'): string | null {
  const stored = c.maps[which]
  if (stored !== null && stored !== '') return stored
  if (wantsCityMap(c)) return googleEmbed(`${c.city}, ${c.state}`, CITY_MAP_ZOOM)
  const address = realAddress(c.contactAddress ?? c.address)
  if (address === undefined) return null
  return googleEmbed(address)
}
