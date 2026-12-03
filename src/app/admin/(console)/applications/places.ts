// City name, state and area names per city key, for showing where each application came from.
import { getCity } from '@/server/content/store'

export type Place = { city: string; state: string }

export async function placesFor(keys: string[]): Promise<Map<string, Place>> {
  const out = new Map<string, Place>()
  await Promise.all(
    [...new Set(keys)].map(async (key) => {
      try {
        const c = await getCity(key)
        out.set(key, { city: c.city, state: c.state })
      } catch {
        // an unloadable city still lists its applications, labelled by key
      }
    }),
  )
  return out
}

/** "Minneapolis, MN": the site the application came from. */
export function placeLabel(places: Map<string, Place>, cityKey: string): string {
  const p = places.get(cityKey)
  return p ? `${p.city}, ${p.state}` : cityKey
}
