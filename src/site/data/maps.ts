import type { CityContent } from '@/server/content/types'
import { isServiceAreaBusiness, realAddress } from '@/server/content/interpolate'

// Whole-city view: a municipal boundary fits at this zoom without dropping to a street.
const CITY_MAP_ZOOM = 11

function googleEmbed(query: string, zoom?: number): string {
  const z = zoom === undefined ? '' : `&z=${zoom}`
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}${z}&output=embed`
}

function pendingAddress(address: string): boolean {
  return / — address pending$/.test(address)
}

/**
 * City-level map: service-area cities by default, and any city with no street
 * address (Austin's locality sentence). `ops.cityMap: false` hides it.
 * Query always comes from city + state, never from the address text.
 */
export function wantsCityMap(
  c: Pick<CityContent, 'address' | 'contactAddress' | 'ops'>,
): boolean {
  if (c.ops?.cityMap === false) return false
  if (isServiceAreaBusiness(c.ops)) return true
  if (pendingAddress(c.address)) return false
  return realAddress(c.contactAddress ?? c.address) === undefined
}

export function mapTitle(
  c: Pick<CityContent, 'city' | 'state' | 'address' | 'contactAddress' | 'ops'>,
  fallback: string,
): string {
  return wantsCityMap(c) ? `Map of ${c.city}, ${c.state}` : fallback
}

// A city's stored embed when it has one (Minneapolis), else a city-level embed for
// service-area cities, else a Google embed of its street address, else none.
export function mapSrc(c: CityContent, which: 'front' | 'home' | 'contact'): string | null {
  const stored = c.maps[which]
  if (stored !== null && stored !== '') return stored
  if (wantsCityMap(c)) return googleEmbed(`${c.city}, ${c.state}`, CITY_MAP_ZOOM)
  const address = realAddress(c.contactAddress ?? c.address)
  if (address === undefined) return null
  return googleEmbed(address)
}
