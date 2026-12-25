// The admin writes the host map with read-modify-write; a read that comes back wrong must never be saved over the
// live map, or every other city's domain stops routing.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GlobalConfigRouter } from '@/server/pipeline/provision'

type Call = { url: string; method: string; body: unknown }

function mockFetch(read: () => Response): Call[] {
  const calls: Call[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET'
    calls.push({ url: String(url), method, body: init?.body ? JSON.parse(String(init.body)) : undefined })
    return method === 'GET' ? read() : new Response('{}', { status: 200 })
  }))
  return calls
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

afterEach(() => vi.unstubAllGlobals())

describe('GlobalConfigRouter', () => {
  it('keeps every existing host when it adds one (the API lists items as key/value pairs)', async () => {
    const calls = mockFetch(() => json([
      { key: 'hosts', value: { 'www.ivycleans.com': 'minneapolis' } },
      { key: 'cityKeys', value: ['minneapolis'] },
    ]))
    await new GlobalConfigRouter('t', 'ecfg_1').setHost('www.ivycleansaustin.com', 'austin')
    const patch = calls.find((c) => c.method === 'PATCH')!
    expect(patch.body).toEqual({
      items: [{ operation: 'upsert', key: 'hosts', value: { 'www.ivycleans.com': 'minneapolis', 'www.ivycleansaustin.com': 'austin' } }],
    })
  })

  it('also reads an object keyed by item, in case the API answers that way', async () => {
    const calls = mockFetch(() => json({ hosts: { 'www.ivycleans.com': 'minneapolis' }, cityKeys: ['minneapolis'] }))
    await new GlobalConfigRouter('t', 'ecfg_1').addCityKey('austin')
    expect(calls.find((c) => c.method === 'PATCH')!.body).toEqual({
      items: [{ operation: 'upsert', key: 'cityKeys', value: ['minneapolis', 'austin'] }],
    })
  })

  it('writes nothing when the read fails, instead of saving a map with only the new host', async () => {
    const calls = mockFetch(() => json({ error: { message: 'not found' } }, 404))
    await expect(new GlobalConfigRouter('t', 'ecfg_1').setHost('www.x.com', 'x')).rejects.toThrow(/404/)
    expect(calls.some((c) => c.method === 'PATCH')).toBe(false)
  })

  it('writes nothing when the read answers something it does not understand', async () => {
    const calls = mockFetch(() => json('unexpected'))
    await expect(new GlobalConfigRouter('t', 'ecfg_1').setHost('www.x.com', 'x')).rejects.toThrow()
    expect(calls.some((c) => c.method === 'PATCH')).toBe(false)
  })
})
