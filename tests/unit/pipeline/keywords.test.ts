import { describe, expect, it } from 'vitest'
import { defaultResidentialKeywords, keywordsForCity } from '@/server/pipeline/keywords'

describe('defaultResidentialKeywords', () => {
  it('localises a residential set with the city, state and areas', () => {
    const keys = defaultResidentialKeywords('Austin', 'TX', ['Round Rock', 'Cedar Park'])
    expect(keys).toContain('house cleaning austin')
    expect(keys).toContain('house cleaning austin tx')
    expect(keys).toContain('maid service austin')
    expect(keys).toContain('house cleaning round rock')
    expect(keys.every((k) => !/janitorial|office|commercial/.test(k))).toBe(true)
  })
})

describe('keywordsForCity', () => {
  it('falls back to the default residential set when DataForSEO is not configured', async () => {
    const keys = await keywordsForCity('Austin', 'TX', ['Round Rock'])
    expect(keys).toEqual(defaultResidentialKeywords('Austin', 'TX', ['Round Rock']))
  })
})
