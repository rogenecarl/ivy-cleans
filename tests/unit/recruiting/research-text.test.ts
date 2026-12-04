import { describe, expect, it } from 'vitest'
import houston from '@content/houston.json'
import type { CityContent } from '@/server/content/types'
import { recruitingFor } from '@/server/recruiting/config'
import { researchJobsText, researchPartnerText } from '@/server/recruiting/research-text'
import { blockedTerms } from '@/server/recruiting/wording'
import { recruitingCity, SETTINGS } from './fixture'

const city = houston as unknown as CityContent

describe('research text', () => {
  it('names the site city and its own areas, from research only', () => {
    const jobs = researchJobsText(city)!
    const partner = researchPartnerText(city)!
    expect(jobs).toContain('Houston')
    expect(jobs).toContain('Homes in Houston Heights:')
    expect(partner).toContain('Katy')
    for (const text of [jobs, partner]) {
      expect(blockedTerms(text)).toEqual([])
      expect(text).not.toMatch(/[–—$]/)
      expect(text.split(/\s+/).length).toBeGreaterThan(100)
    }
  })

  it('is null when the research is too thin to say anything real', () => {
    const thin = { ...city, research: { ...city.research, suburbs: city.research.suburbs.slice(0, 1) } }
    expect(researchJobsText(thin)).toBeNull()
    expect(researchPartnerText(thin)).toBeNull()
  })

  it('fills a site with no hand-written text, and hand-written text still wins', () => {
    const bare: CityContent = {
      ...city,
      status: 'live',
      ops: { recruiting: SETTINGS },
      sections: Object.fromEntries(Object.entries(city.sections).filter(([k]) => !k.startsWith('recruit.'))),
    }
    const r = recruitingFor(bare)!
    expect(r.jobs?.local).toBe(researchJobsText(bare))
    expect(r.partner?.local).toBe(researchPartnerText(bare))
    expect(recruitingFor(recruitingCity())!.jobs?.local).toMatch(/^Jobs: /)
  })
})
