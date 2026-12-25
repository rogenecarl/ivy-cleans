// Research runs one step per request on the live site: Vercel stops a request long before a whole city is researched.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { readFile, rm } from 'node:fs/promises'
import { loadDraft } from '@/server/content/drafts'
import { revalidateCity } from '@/server/content/store'
import { pendingResearchItems, runStage } from '@/server/pipeline/stages'
import { pendingItemsLogic, regenerateLogic } from '@/server/pipeline/admin-logic'
import { RESEARCH_SEARCH_TOOL, StubModelClient } from '@/server/pipeline/model'
import { CountingClient, FIXTURE_PATH, KEY, cityPath, draftPath, loadFixtures, newClient, progressPath, resetDraft } from './helpers'

type Fixtures = ConstructorParameters<typeof StubModelClient>[0]

// the stub with one change, for the failure cases the live model can produce
async function alteredClient(change: (f: Fixtures) => void): Promise<CountingClient> {
  const fixtures = JSON.parse(await readFile(FIXTURE_PATH, 'utf-8')) as Fixtures
  change(fixtures)
  return new CountingClient(new StubModelClient(fixtures))
}

const pending = async () => pendingResearchItems(await loadDraft(KEY)).map((i) => i.slug)

// what the browser does: ask what is owed, run the first thing, ask again
async function walk(): Promise<string[][]> {
  const requests: string[][] = []
  for (let next = await pending(); next.length > 0; next = await pending()) {
    const client = newClient()
    await runStage(client, KEY, 'research', next[0])
    requests.push(client.calls)
  }
  return requests
}

describe('research, one step per request', () => {
  beforeAll(loadFixtures)
  beforeEach(resetDraft)
  afterAll(async () => {
    await rm(draftPath(KEY), { force: true })
    await rm(cityPath(KEY), { force: true })
    await rm(progressPath(KEY), { force: true })
    revalidateCity(KEY)
  })

  it('owes the metro pass, the area pass and the area list before it knows the areas', async () => {
    expect(await pending()).toEqual(['metro', 'areas', 'area-list'])
  })

  it('never makes more than one model call in a request', async () => {
    const requests = await walk()
    expect(requests.length).toBeGreaterThan(4)
    for (const calls of requests) expect(calls).toHaveLength(1)
  })

  it('a single step does not mark research done', async () => {
    await runStage(newClient(), KEY, 'research', 'metro')
    const draft = await loadDraft(KEY)
    expect(draft.done).not.toContain('research')
    expect(draft.research).toBeUndefined()
    expect(await pending()).toEqual(['areas', 'area-list'])
  })

  it('lists every area, then structuring, once the area list exists', async () => {
    await runStage(newClient(), KEY, 'research', 'metro')
    await runStage(newClient(), KEY, 'research', 'areas')
    await runStage(newClient(), KEY, 'research', 'area-list')
    const next = await pending()
    expect(next.every((slug) => slug.startsWith('area:'))).toBe(true)
    expect(next.length).toBeGreaterThan(1)
    for (const slug of next) await runStage(newClient(), KEY, 'research', slug)
    const structuring = await pending()
    expect(structuring.at(-1)).toBe('structure')
    expect(structuring.slice(0, -1).every((slug) => slug.startsWith('structure:'))).toBe(true)
  })

  it('finishing the last step completes the stage with the same research as one long run', async () => {
    await walk()
    const stepped = await loadDraft(KEY)
    expect(stepped.done).toContain('research')

    await resetDraft()
    await runStage(newClient(), KEY, 'research')
    const whole = await loadDraft(KEY)
    expect(stepped.research).toEqual(whole.research)
    expect(stepped.claims).toEqual(whole.claims)
    expect(stepped.sources).toEqual(whole.sources)
  })

  it('a step already finished costs nothing when it is repeated', async () => {
    await runStage(newClient(), KEY, 'research', 'metro')
    const again = newClient()
    await runStage(again, KEY, 'research', 'metro')
    expect(again.calls).toEqual([])
  })

  it('refuses a step it does not know, and structuring before the areas are in', async () => {
    await expect(runStage(newClient(), KEY, 'research', 'area:nowhere')).rejects.toThrow('nowhere')
    await expect(runStage(newClient(), KEY, 'research', 'structure')).rejects.toThrow(/structure|metro|areas/)
  })

  it('the console asks for the steps, by name', async () => {
    const result = await pendingItemsLogic(KEY, 'research')
    expect(result.ok && result.items.map((i) => i.slug)).toEqual(['metro', 'areas', 'area-list'])
    expect(result.ok && result.items.every((i) => i.name !== '')).toBe(true)
  })

  it('regenerating from the console only clears: the browser walks the steps', async () => {
    await walk()
    await runStage(newClient(), KEY, 'verify')
    const result = await regenerateLogic(KEY, 'research')
    expect(result.ok).toBe(true)
    const draft = await loadDraft(KEY)
    expect(draft.done).toEqual([])
    expect(draft.researchParts).toBeUndefined()
    expect(draft.researchAreaNames).toBeUndefined()
    expect(await pending()).toEqual(['metro', 'areas', 'area-list'])
  })

  it('searches with the web search tool that cites its sources', () => {
    // the dynamic-filtering versions return research text with no citations, which leaves every fact unsourced
    expect(RESEARCH_SEARCH_TOOL.type).toBe('web_search_20250305')
  })

  it('stops a research pass that comes back without a single source, and keeps nothing from it', async () => {
    const client = await alteredClient((f) => {
      f.research['research.metro'] = { text: 'Findings with no citations.', sources: [] }
    })
    await expect(runStage(client, KEY, 'research', 'metro')).rejects.toThrow(/source/i)
    expect(await pending()).toEqual(['metro', 'areas', 'area-list'])
  })

  it('stops when organising the findings leaves no areas, instead of building a site without area pages', async () => {
    const steps = await pending()
    expect(steps[0]).toBe('metro')
    await runStage(newClient(), KEY, 'research', 'metro')
    await runStage(newClient(), KEY, 'research', 'areas')
    await runStage(newClient(), KEY, 'research', 'area-list')
    for (const slug of (await pending()).filter((s) => s.startsWith('area:'))) await runStage(newClient(), KEY, 'research', slug)
    const client = await alteredClient((f) => {
      ;(f.generated['research.structure'] as { suburbs: unknown[] }).suburbs = []
    })
    await expect(runStage(client, KEY, 'research', 'structure')).rejects.toThrow(/no areas/i)
    const draft = await loadDraft(KEY)
    expect(draft.research).toBeUndefined()
    expect(draft.done).not.toContain('research')
    expect((await pending()).at(-1)).toBe('structure')
  })

  it('organises one area per request so housing stays on that area', async () => {
    await runStage(newClient(), KEY, 'research', 'metro')
    await runStage(newClient(), KEY, 'research', 'areas')
    await runStage(newClient(), KEY, 'research', 'area-list')
    for (const slug of (await pending()).filter((s) => s.startsWith('area:'))) await runStage(newClient(), KEY, 'research', slug)
    const first = (await pending())[0]
    expect(first.startsWith('structure:')).toBe(true)
    const client = newClient()
    await runStage(client, KEY, 'research', first)
    expect(client.calls).toEqual([`generate:research.${first.replace(':', '.')}`])
    const draft = await loadDraft(KEY)
    expect(draft.research).toBeUndefined()
    expect(draft.researchAreaStructures?.[first.slice('structure:'.length)]).toBeDefined()
    const again = newClient()
    await runStage(again, KEY, 'research', first)
    expect(again.calls).toEqual([])
  })
})
