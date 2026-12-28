import { describe, expect, it } from 'vitest'
import { recruitingFor } from '@/server/recruiting/config'
import { blockedTerms, blockedTermsInValues, missingStatements } from '@/server/recruiting/wording'
import { PARTNER_FIELDS, PROVIDER_FIELDS } from '@/server/recruiting/schema'
import {
  areaRecruitLine,
  contactRecruitLine,
  homeRecruitBand,
  jobPageData,
  jobPostingJsonLd,
  partnerPageData,
  providerLink,
  RECRUIT_FORM_COPY,
  recruitingPaths,
} from '@/site/data/recruiting'
import { siteData } from '@/site/data/site'
import { sitePaths } from '@/site/data/routes'
import { linkGraph } from '@/site/data/link-graph'
import type { ListSection } from '@/site/data/recruiting'
import { recruitingCity, SETTINGS } from './fixture'
import { getCity } from '@/server/content/store'
import type { CityContent } from '@/server/content/types'

const text = (sections: ListSection[]) => sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.items ?? [])]).join('\n')

describe('recruiting page copy', () => {
  for (const settings of [SETTINGS, { ...SETTINGS, payModel: 'percent_of_job' as const, payPercent: 45, openingStatus: 'list_only' as const }]) {
    const c = recruitingCity(settings)
    const r = recruitingFor(c)!

    it(`the job page passes the wording check and carries every required statement (${settings.payModel}, ${settings.openingStatus})`, () => {
      const page = jobPageData(c, r)
      const body = [page.h1, page.opening, text(page.sections), page.local, ...page.faqs.flatMap((f) => [f.q, f.a]), page.formHeading, page.meta.title, page.meta.description].join('\n')
      expect(blockedTerms(body)).toEqual([])
      expect(missingStatements({ title: page.h1, opening: page.opening, body })).toEqual([])
    })

    it(`the partner page and forms pass the wording check (${settings.payModel})`, () => {
      const partner = partnerPageData(c, r)
      const all = [
        partner.h1, partner.opening, text(partner.sections), partner.local, ...partner.faqs.flatMap((f) => [f.q, f.a]), partner.meta.title, partner.meta.description,
        ...[...PROVIDER_FIELDS, ...PARTNER_FIELDS].flatMap((f) => [f.label, ...(f.rule.kind === 'choice' ? f.rule.options : [])]),
        JSON.stringify(RECRUIT_FORM_COPY),
      ].join('\n')
      expect(blockedTerms(all)).toEqual([])
    })
  }
})

describe('JobPosting markup', () => {
  it('is present only while the opening is open, as a contractor posting with validThrough', () => {
    const c = recruitingCity()
    const r = recruitingFor(c)!
    const ld = jobPostingJsonLd(c, r, 'https://www.ivycleans.com/cleaning-jobs/minneapolis-mn')!
    expect(ld).toMatchObject({ '@type': 'JobPosting', employmentType: 'CONTRACTOR', validThrough: '2099-12-31T23:59:59', datePosted: '2026-12-01' })
    expect(blockedTermsInValues(ld)).toEqual([])

    const listOnly = recruitingCity({ openingStatus: 'list_only', openingValidThrough: undefined, openingPostedOn: undefined })
    const lr = recruitingFor(listOnly)!
    expect(jobPostingJsonLd(listOnly, lr, null)).toBeNull()

    const expired = recruitingCity({ openingValidThrough: '2020-01-01' })
    const er = recruitingFor(expired)!
    expect(jobPostingJsonLd(expired, er, null)).toBeNull()
  })

  it('emits baseSalary from the per-job pay range and the Minneapolis street address ZIP', () => {
    const c = recruitingCity()
    const r = recruitingFor(c)!
    const ld = jobPostingJsonLd(c, r, 'https://www.ivycleans.com/cleaning-jobs/minneapolis-mn')!
    expect(ld.baseSalary).toEqual({
      '@type': 'MonetaryAmount',
      currency: 'USD',
      value: { '@type': 'QuantitativeValue', minValue: 90, maxValue: 140, unitText: 'JOB' },
    })
    expect(ld.jobLocation).toEqual({
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '5821 Cedar Lake Road, West Unit 208',
        addressLocality: 'Minneapolis',
        addressRegion: 'MN',
        postalCode: '55416',
        addressCountry: 'US',
      },
    })
  })

  it('uses a generated city ZIP for postalCode and omits streetAddress on a service-area site', async () => {
    const downers = await getCity('downers-grove')
    const c: CityContent = {
      ...downers,
      ops: { ...(downers.ops ?? {}), recruiting: { ...SETTINGS, payPerJobLow: 50, payPerJobHigh: 125 } },
    }
    const r = recruitingFor(c)!
    const ld = jobPostingJsonLd(c, r, 'https://www.ivycleansdownersgrove.com/cleaning-jobs/downers-grove-il')!
    expect(ld.baseSalary).toMatchObject({
      currency: 'USD',
      value: { minValue: 50, maxValue: 125, unitText: 'JOB' },
    })
    const address = (ld.jobLocation as { address: Record<string, unknown> }).address
    expect(address).toMatchObject({
      addressLocality: 'Downers Grove',
      addressRegion: 'IL',
      postalCode: downers.ops?.zips?.[0] ?? downers.research.zips[0],
      addressCountry: 'US',
    })
    expect(address).not.toHaveProperty('streetAddress')
  })

  it('falls back to research ZIPs when the operator has not entered ops.zips', () => {
    const c = recruitingCity()
    c.address = 'Testville, MN'
    c.ops = { ...(c.ops ?? {}), zips: undefined }
    c.research = { ...c.research, zips: ['55401', '55402'] }
    const r = recruitingFor(c)!
    const address = (jobPostingJsonLd(c, r, null)!.jobLocation as { address: { postalCode?: string } }).address
    expect(address.postalCode).toBe('55401')
  })

  it('omits postalCode when the city has no stored ZIP and no street address', () => {
    const c = recruitingCity()
    c.address = 'Testville, MN'
    c.research = { ...c.research, zips: [] }
    c.ops = { ...(c.ops ?? {}), zips: [] }
    const r = recruitingFor(c)!
    const address = (jobPostingJsonLd(c, r, null)!.jobLocation as { address: Record<string, unknown> }).address
    expect(address).not.toHaveProperty('postalCode')
    expect(address).not.toHaveProperty('streetAddress')
  })

  it('omits baseSalary when pay is a percentage of each job', () => {
    const c = recruitingCity({ payModel: 'percent_of_job', payPercent: 45, payPerJobLow: undefined, payPerJobHigh: undefined })
    const r = recruitingFor(c)!
    expect(jobPostingJsonLd(c, r, null)).not.toHaveProperty('baseSalary')
  })
})

describe('links and routes', () => {
  const c = recruitingCity()

  it('adds "Become a Cleaning Provider" last in the menu and the footer, only when recruiting is on', () => {
    const { site, innerSite } = siteData(c)
    expect(site.nav.at(-1)).toEqual({ label: 'Become a Cleaning Provider', href: '/cleaning-jobs/minneapolis-mn', wide: true })
    expect(innerSite.footerLinks.at(-1)?.label).toBe('Become a Cleaning Provider')
    expect(providerLink(recruitingCity({ enabled: false }))).toBeNull()
    expect(siteData(recruitingCity({ enabled: false })).site.nav.map((l) => l.label)).not.toContain('Become a Cleaning Provider')
  })

  it('adds the front-page band and the contact note, worded for contractors, only when recruiting is on', () => {
    const band = homeRecruitBand(c)!
    expect(band.link.href).toBe('/cleaning-jobs/minneapolis-mn')
    expect(blockedTerms(`${band.heading} ${band.text} ${band.link.label}`)).toEqual([])
    expect(contactRecruitLine(c)?.link).toEqual({ label: 'Become a Cleaning Provider', href: '/cleaning-jobs/minneapolis-mn' })
    expect(homeRecruitBand(recruitingCity({ enabled: false }))).toBeNull()
    expect(contactRecruitLine(recruitingCity({ enabled: false }))).toBeNull()
  })

  it('links each area page to its own job page', () => {
    const [a, b] = c.research.suburbs
    expect(areaRecruitLine(c, a)).toEqual({
      lead: 'Looking for cleaning work in Apple Valley?',
      link: { label: 'See cleaning jobs in Apple Valley', href: '/cleaning-jobs/apple-valley-mn' },
    })
    expect(areaRecruitLine(c, b)?.link.href).toBe('/cleaning-jobs/farmington-mn')
  })

  it('serves and links every recruiting page with no broken internal link', () => {
    const paths = recruitingPaths(c)
    expect(paths[0]).toBe('/cleaning-jobs/minneapolis-mn')
    expect(paths).toContain('/cleaning-jobs/edina-mn')
    expect(paths).toContain('/cleaning-jobs/st-louis-park-mn')
    expect(paths.at(-1)).toBe('/cleaning-subcontract-work/minneapolis-mn')
    expect(paths.length).toBe(2 + c.research.suburbs.length)
    for (const p of recruitingPaths(c)) expect(sitePaths(c)).toContain(p)
    expect(linkGraph(c).problems).toEqual([])
  })
})

describe('area job pages (programmatic, one per area)', () => {
  const c = recruitingCity()
  const r = recruitingFor(c)!

  it('makes one page per area, named after the area, never the site city', () => {
    expect(r.areaPages.map((p) => p.slug)).toEqual(c.research.suburbs.map((s) => `${s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-mn`))
    expect(r.areaPages.map((p) => p.slug)).not.toContain('minneapolis-mn')
  })

  it('every area page passes the wording check, carries every required statement, and names its area', () => {
    for (const page of r.areaPages) {
      const data = jobPageData(c, r, page)
      const body = [data.h1, data.opening, text(data.sections), data.local, ...data.faqs.flatMap((f) => [f.q, f.a]), data.formHeading, data.meta.title, data.meta.description].join('\n')
      expect(data.h1, page.slug).toBe(`House Cleaning Jobs in ${page.area.name}, MN for Independent Contractors`)
      expect(blockedTerms(body), page.slug).toEqual([])
      expect(missingStatements({ title: data.h1, opening: data.opening, body }), page.slug).toEqual([])
    }
  })

  it('links each area page to nearby area pages and back to the city page', () => {
    const data = jobPageData(c, r, r.areaPages[0])
    const links = data.sections.flatMap((s) => s.links ?? []).map((l) => l.href)
    expect(links).toContain('/cleaning-jobs/minneapolis-mn')
    expect(links.filter((h) => h !== '/cleaning-jobs/minneapolis-mn').length).toBeGreaterThan(0)
    const main = jobPageData(c, r)
    expect(main.sections.flatMap((s) => s.links ?? []).length).toBe(r.areaPages.length)
  })

  it('gives each area page its own JobPosting location', () => {
    const page = r.areaPages.find((p) => p.area.name === 'Edina')!
    const ld = jobPostingJsonLd(c, r, null, page)!
    const address = (ld.jobLocation as { address: Record<string, unknown> }).address
    expect(address.addressLocality).toBe('Edina')
    expect(address).not.toHaveProperty('streetAddress')
    expect(address).not.toHaveProperty('postalCode')
    expect(ld.baseSalary).toMatchObject({ currency: 'USD', value: { minValue: 90, maxValue: 140 } })
  })

  it('keeps every area page text distinct', () => {
    const texts = r.areaPages.map((p) => p.local)
    expect(new Set(texts).size).toBe(texts.length)
  })
})
