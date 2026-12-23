import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { deleteSiteLogic } from '@/server/pipeline/admin-logic'
import { purgeEntry, readEntry, writeEntry } from '@/server/content/entries'
import { revalidateCity } from '@/server/content/store'

const removeRow = vi.fn(async () => {})
const deleteRow = vi.fn(async () => {})
vi.mock('@/server/content/db-store', () => ({ removeRow, deleteRow }))

const CONTENT_DIR = path.join(process.cwd(), 'content')
const CITIES_JSON = path.join(CONTENT_DIR, '_cities.json')
const DOMAINS_JSON = path.join(CONTENT_DIR, '_domains.json')
const KEY = 'ztest-deleteville'
const HOST = 'ztest-delete.example'

type Domains = { default: string; hosts: Record<string, string> }

async function wipe() {
  await rm(path.join(CONTENT_DIR, `${KEY}.json`), { force: true })
  await rm(path.join(CONTENT_DIR, '_drafts', `${KEY}.json`), { force: true })
  await rm(path.join(CONTENT_DIR, '_drafts', `${KEY}.progress.json`), { force: true })
  revalidateCity(KEY)
}

async function seed(status: 'draft' | 'live') {
  await writeEntry('city', KEY, { city: 'Ztest Deleteville', status })
  await writeEntry('draft', KEY, { facts: { city: 'Ztest Deleteville' } })
  await writeEntry('progress', KEY, { events: [] })
  const cities = (await readEntry('index', 'cities')) as string[]
  if (!cities.includes(KEY)) await writeEntry('index', 'cities', [...cities, KEY])
  const domains = (await readEntry('index', 'domains')) as Domains
  await writeEntry('index', 'domains', { ...domains, hosts: { ...domains.hosts, [HOST]: KEY } })
}

let citiesSnapshot: string
let domainsSnapshot: string

beforeAll(async () => {
  citiesSnapshot = await readFile(CITIES_JSON, 'utf-8')
  domainsSnapshot = await readFile(DOMAINS_JSON, 'utf-8')
})

afterAll(async () => {
  await wipe()
  await writeFile(CITIES_JSON, citiesSnapshot, 'utf-8')
  await writeFile(DOMAINS_JSON, domainsSnapshot, 'utf-8')
})

describe('deleteSiteLogic', () => {
  beforeEach(async () => {
    await wipe()
    await writeFile(CITIES_JSON, citiesSnapshot, 'utf-8')
    await writeFile(DOMAINS_JSON, domainsSnapshot, 'utf-8')
  })

  it('removes the document, the draft, the progress log, its index entry and its hosts', async () => {
    await seed('draft')
    expect(await deleteSiteLogic(KEY)).toEqual({ ok: true })
    expect(await readEntry('city', KEY)).toBeNull()
    expect(await readEntry('draft', KEY)).toBeNull()
    expect(await readEntry('progress', KEY)).toBeNull()
    expect((await readEntry('index', 'cities')) as string[]).not.toContain(KEY)
    expect(((await readEntry('index', 'domains')) as Domains).hosts[HOST]).toBeUndefined()
  })

  it('leaves every other site in the indexes alone', async () => {
    await seed('draft')
    await deleteSiteLogic(KEY)
    const before = JSON.parse(citiesSnapshot) as string[]
    expect((await readEntry('index', 'cities')) as string[]).toEqual(before.filter((k) => k !== KEY))
    expect(((await readEntry('index', 'domains')) as Domains).hosts).toEqual((JSON.parse(domainsSnapshot) as Domains).hosts)
  })

  it('deletes a site that only has a draft so far', async () => {
    await writeEntry('draft', KEY, { facts: { city: 'Ztest Deleteville' } })
    expect(await deleteSiteLogic(KEY)).toEqual({ ok: true })
    expect(await readEntry('draft', KEY)).toBeNull()
  })

  it('refuses a live site and changes nothing', async () => {
    await seed('live')
    const result = await deleteSiteLogic(KEY)
    expect(result.ok).toBe(false)
    expect(await readEntry('city', KEY)).not.toBeNull()
    expect(await readEntry('draft', KEY)).not.toBeNull()
    expect((await readEntry('index', 'cities')) as string[]).toContain(KEY)
  })

  it('refuses a key with no site and a malformed key', async () => {
    expect((await deleteSiteLogic(KEY)).ok).toBe(false)
    expect((await deleteSiteLogic('../minneapolis')).ok).toBe(false)
  })
})

describe('purgeEntry in the database', () => {
  const prior = process.env.CONTENT_STORE
  beforeEach(() => {
    process.env.CONTENT_STORE = 'db'
    removeRow.mockClear()
    deleteRow.mockClear()
  })
  afterAll(() => {
    if (prior === undefined) delete process.env.CONTENT_STORE
    else process.env.CONTENT_STORE = prior
  })

  it('removes the row outright when no committed file would answer instead', async () => {
    await purgeEntry('city', 'ztest-nofile-anywhere')
    expect(removeRow).toHaveBeenCalledWith('city', 'ztest-nofile-anywhere')
    expect(deleteRow).not.toHaveBeenCalled()
  })

  it('leaves a tombstone when a committed file exists, so the file stays hidden', async () => {
    await purgeEntry('city', 'houston')
    expect(deleteRow).toHaveBeenCalledWith('city', 'houston')
    expect(removeRow).not.toHaveBeenCalled()
  })
})
