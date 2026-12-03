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

  it('links every area page to the site city job page', () => {
    const [a, b] = c.research.suburbs
    expect(areaRecruitLine(c, a)).toEqual({
      lead: 'Looking for cleaning work in Apple Valley?',
      link: { label: 'Become a Cleaning Provider', href: '/cleaning-jobs/minneapolis-mn' },
    })
    expect(areaRecruitLine(c, b)?.link.href).toBe('/cleaning-jobs/minneapolis-mn')
  })

  it('serves and links every recruiting page with no broken internal link', () => {
    expect(recruitingPaths(c)).toEqual(['/cleaning-jobs/minneapolis-mn', '/cleaning-subcontract-work/minneapolis-mn'])
    for (const p of recruitingPaths(c)) expect(sitePaths(c)).toContain(p)
    expect(linkGraph(c).problems).toEqual([])
  })
})
