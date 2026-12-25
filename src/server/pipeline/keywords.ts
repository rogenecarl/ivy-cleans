// Search phrases for a new city. DataForSEO when it is configured; otherwise a residential default set
// localised with the city, state and researched areas. Never invented commercial terms.

export function defaultResidentialKeywords(city: string, state: string, areas: readonly string[] = []): string[] {
  const c = city.trim()
  const st = state.trim()
  const base = [
    `house cleaning ${c}`,
    `house cleaning ${c} ${st}`,
    `residential cleaning ${c}`,
    `maid service ${c}`,
    `deep cleaning ${c}`,
    `move out cleaning ${c}`,
    `apartment cleaning ${c}`,
    `house cleaners ${c}`,
  ]
  const local = areas
    .map((a) => a.trim())
    .filter(Boolean)
    .slice(0, 6)
    .map((a) => `house cleaning ${a}`)
  return [...new Set([...base, ...local].map((s) => s.toLowerCase()))]
}

function dataForSeoConfigured(): boolean {
  const login = process.env.DATAFORSEO_LOGIN?.trim() ?? ''
  const password = process.env.DATAFORSEO_PASSWORD?.trim() ?? ''
  return login !== '' && password !== ''
}

type KeywordRow = { keyword?: string; search_volume?: number | null }

/** Live volumes when credentials exist. Empty on any miss, so the caller can fall back. */
async function fetchDataForSeoKeywords(seeds: readonly string[]): Promise<string[]> {
  if (!dataForSeoConfigured() || process.env.STUB_MODEL === '1' || process.env.VITEST) return []
  const login = process.env.DATAFORSEO_LOGIN!.trim()
  const password = process.env.DATAFORSEO_PASSWORD!.trim()
  const auth = Buffer.from(`${login}:${password}`).toString('base64')
  try {
    const res = await fetch('https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live', {
      method: 'POST',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([{ keywords: seeds, location_code: 2840, language_code: 'en' }]),
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return []
    const body = (await res.json()) as { tasks?: Array<{ result?: KeywordRow[] | null }> }
    const rows = body.tasks?.[0]?.result ?? []
    return rows
      .filter((r) => typeof r.keyword === 'string' && r.keyword.trim() !== '' && (r.search_volume ?? 0) > 0)
      .map((r) => r.keyword!.trim().toLowerCase())
  } catch {
    return []
  }
}

/** Keywords for the structuring pass and the writers. Defaults when DataForSEO is off or returns nothing. */
export async function keywordsForCity(city: string, state: string, areas: readonly string[] = []): Promise<string[]> {
  const defaults = defaultResidentialKeywords(city, state, areas)
  const live = await fetchDataForSeoKeywords(defaults)
  return live.length > 0 ? live : defaults
}
