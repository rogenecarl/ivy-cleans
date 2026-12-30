import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getCity } from '@/server/content/store'

/** Live city keys registered in content/_cities.json, so a new city does not need a hand-kept list. */
export async function liveCityKeysFromRegistry(): Promise<string[]> {
  const keys = JSON.parse(await readFile(path.join(process.cwd(), 'content/_cities.json'), 'utf-8')) as string[]
  const live: string[] = []
  for (const key of keys) {
    try {
      const doc = await getCity(key)
      if (doc.status === 'live') live.push(key)
    } catch {
      // a registry key with no readable document is not live
    }
  }
  return live.sort()
}
