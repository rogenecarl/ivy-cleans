import { describe, expect, it, vi } from 'vitest'
import type { CityContent } from '@/server/content/types'
import type { DomainsIndex } from '@/server/content/resolve-rewrite'
import { parseRecruitingOps, payLine, recruitingFor, siteSlugFor } from '@/server/recruiting/config'
import { buildApplicationEmail } from '@/server/recruiting/email'
import { parseApplication, zipInState } from '@/server/recruiting/schema'
import { submitApplication, type ApplicationPorts } from '@/server/recruiting/submit'
import type { ApplicationInput, ApplicationRecord } from '@/server/recruiting/types'
import { blockedTerms } from '@/server/recruiting/wording'
import { recruitingCity, SETTINGS } from './fixture'

const domains: DomainsIndex = { default: 'minneapolis', hosts: { 'www.ivycleans.com': 'minneapolis' } }

function providerForm(overrides: Record<string, string> = {}): FormData {
  const f = new FormData()
  const values = {
    name: 'Sam Rivera',
    phone: '612-555-0100',
    email: 'sam@example.com',
    zip: '55124',
    days: 'Weekdays',
    experience: '1 to 2 years',
    ownSupplies: 'Yes',
    ownTransport: 'Yes',
    ...overrides,
  }
  for (const [k, v] of Object.entries(values)) f.set(k, v)
  return f
}

function partnerForm(): FormData {
  const f = new FormData()
  const values = {
    business: 'Bright Crew LLC',
    name: 'Ana Ortiz',
    phone: '612-555-0101',
    email: 'ana@example.com',
    entity: 'LLC',
    serviceArea: 'Edina, Bloomington',
    crewSize: '3',
    cleansPerWeek: '12',
    years: '4',
    insured: 'Yes, and I can send proof',
  }
  for (const [k, v] of Object.entries(values)) f.set(k, v)
  return f
}

function ports(city: CityContent, overrides: Partial<ApplicationPorts> = {}) {
  const saved: ApplicationInput[] = []
  const marks: [string, string, string | null][] = []
  const sent: unknown[] = []
  const p: ApplicationPorts = {
    countRecentByIpHash: async () => 0,
    createApplication: async (input) => {
      saved.push(input)
      return { ...input, id: 'app-1', status: 'new', notes: '', emailStatus: 'pending', emailError: null, submittedAt: new Date(), updatedAt: new Date() } as ApplicationRecord
    },
    markApplicationEmail: async (id, status, error) => {
      marks.push([id, status, error])
    },
    getCity: async () => city,
    sendEmail: vi.fn(async (args) => {
      sent.push(args)
      return { ok: true as const }
    }),
    dashboardUrlFor: (id) => `https://www.ivycleans.com/admin/applications/${id}`,
    ...overrides,
  }
  return { p, saved, marks, sent }
}

const base = { host: 'www.ivycleans.com', renderedCityKey: 'minneapolis', clientIp: '1.2.3.4', ipSalt: 'salt', domains }

describe('recruitingFor', () => {
  it('publishes one job page and one partner page, named after the site city', () => {
    const r = recruitingFor(recruitingCity())!
    expect(r.slug).toBe('minneapolis-mn')
    expect(r.jobs).not.toBeNull()
    expect(r.partner).not.toBeNull()
    expect(r.open).toBe(true)
  })

  it('is off when disabled, invalid, missing, or the state is blocked', () => {
    expect(recruitingFor(recruitingCity({ enabled: false }))).toBeNull()
    expect(recruitingFor(recruitingCity({ payPerJobHigh: undefined }))).toBeNull()
    expect(recruitingFor(recruitingCity({}, { state: 'CA' }))).toBeNull()
    const noOps = recruitingCity()
    delete noOps.ops!.recruiting
    expect(recruitingFor(noOps)).toBeNull()
  })

  it('closes the opening once the valid-through date passes', () => {
    expect(recruitingFor(recruitingCity({ openingValidThrough: '2020-01-01' }))!.open).toBe(false)
    expect(recruitingFor(recruitingCity({ openingStatus: 'list_only', openingValidThrough: undefined }))!.open).toBe(false)
  })

  it('holds the job page in an attorney-review state until legal review is recorded', () => {
    const held = recruitingFor(recruitingCity({}, { state: 'OH' }))!
    expect(held.soloAllowed).toBe(false)
    expect(held.jobs).toBeNull()
    expect(held.partner).not.toBeNull()
    expect(recruitingFor(recruitingCity({ legalReviewedOn: '2026-12-01' }, { state: 'OH' }))!.jobs).not.toBeNull()
  })
})

describe('parseRecruitingOps', () => {
  it('accepts the settings and names what is wrong', () => {
    expect(parseRecruitingOps(SETTINGS).ok).toBe(true)
    const bad = parseRecruitingOps({ ...SETTINGS, openingValidThrough: undefined, cleanerRequirements: ['Wear our uniform'] })
    expect(bad.ok).toBe(false)
    if (!bad.ok) {
      expect(bad.error).toContain('valid through')
      expect(bad.error).toContain('uniform')
    }
  })

  it('formats pay per job or as a percent', () => {
    expect(payLine(SETTINGS)).toBe('$90 to $140 per job')
    expect(payLine({ ...SETTINGS, payModel: 'percent_of_job', payPercent: 45 })).toBe('45% of each job')
  })

  it('names both pages after the site city', () => {
    expect(siteSlugFor({ city: 'St. Paul', state: 'MN' })).toBe('st-paul-mn')
  })
})

describe('parseApplication', () => {
  it('parses a complete provider form into label-keyed payload', () => {
    const r = parseApplication(providerForm(), 'provider', 'MN')
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.fields).toMatchObject({ name: 'Sam Rivera', zip: '55124', email: 'sam@example.com' })
      expect(r.fields.payload['Home ZIP code']).toBe('55124')
    }
  })

  it('rejects a ZIP outside the site state, a bad email, and a missing choice', () => {
    const r = parseApplication(providerForm({ zip: '54016', email: 'nope', days: '' }), 'provider', 'MN')
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.fieldErrors).sort()).toEqual(['days', 'email', 'zip'])
    expect(zipInState('32801', 'FL')).toBe(true)
    expect(zipInState('55401', 'FL')).toBe(false)
  })

  it('accepts only the listed choices', () => {
    const r = parseApplication(providerForm({ ownSupplies: 'Maybe' }), 'provider', 'MN')
    expect(r.ok).toBe(false)
  })
})

describe('submitApplication', () => {
  const city = recruitingCity()

  it('saves the application first, then emails the team with reply-to the applicant', async () => {
    const { p, saved, marks, sent } = ports(city)
    const r = await submitApplication({ ...base, form: providerForm(), kind: 'provider', pageSlug: 'minneapolis-mn' }, p)
    expect(r).toEqual({ ok: true })
    expect(saved[0]).toMatchObject({ cityKey: 'minneapolis', kind: 'provider', pagePath: '/cleaning-jobs/minneapolis-mn', isTest: false })
    expect(sent).toHaveLength(1)
    expect((sent[0] as { replyTo: string }).replyTo).toBe('sam@example.com')
    expect(marks).toEqual([['app-1', 'sent', null]])
  })

  it('keeps the application when the email fails', async () => {
    const { p, saved, marks } = ports(city, { sendEmail: async () => ({ ok: false, error: 'resend down' }) })
    const r = await submitApplication({ ...base, form: partnerForm(), kind: 'partner', pageSlug: 'minneapolis-mn' }, p)
    expect(r).toEqual({ ok: true })
    expect(saved[0].pagePath).toBe('/cleaning-subcontract-work/minneapolis-mn')
    expect(marks).toEqual([['app-1', 'failed', 'resend down']])
  })

  it('takes an application from an area job page and records that page', async () => {
    const { p, saved, sent } = ports(city)
    const r = await submitApplication({ ...base, form: providerForm(), kind: 'provider', pageSlug: 'edina-mn' }, p)
    expect(r).toEqual({ ok: true })
    expect(saved[0].pagePath).toBe('/cleaning-jobs/edina-mn')
    expect((sent[0] as { email: { subject: string } }).email.subject).toContain('Minneapolis')
  })

  it('refuses a page the city does not publish', async () => {
    const { p, saved } = ports(city)
    const r = await submitApplication({ ...base, form: providerForm(), kind: 'provider', pageSlug: 'orlando-fl' }, p)
    expect(r).toEqual({ ok: false, error: 'closed' })
    expect(saved).toEqual([])
  })

  it('tells a bot it succeeded and stores nothing', async () => {
    const { p, saved } = ports(city)
    const form = providerForm()
    form.set('website_url', 'http://spam')
    expect(await submitApplication({ ...base, form, kind: 'provider', pageSlug: 'minneapolis-mn' }, p)).toEqual({ ok: true })
    expect(saved).toEqual([])
  })

  it('rate-limits a busy IP', async () => {
    const { p } = ports(city, { countRecentByIpHash: async () => 5 })
    const r = await submitApplication({ ...base, form: providerForm(), kind: 'provider', pageSlug: 'minneapolis-mn' }, p)
    expect(r).toEqual({ ok: false, error: 'rate-limit' })
  })

  it('marks a draft city submission as a test and sends no email', async () => {
    const { p, saved, sent, marks } = ports(recruitingCity({}, { status: 'draft' }))
    await submitApplication({ ...base, form: providerForm(), kind: 'provider', pageSlug: 'minneapolis-mn' }, p)
    expect(saved[0].isTest).toBe(true)
    expect(sent).toEqual([])
    expect(marks[0][1]).toBe('skipped')
  })
})

describe('buildApplicationEmail', () => {
  const app: ApplicationInput = {
    cityKey: 'minneapolis',
    kind: 'provider',
    pagePath: '/cleaning-jobs/minneapolis-mn',
    name: 'Sam <b>Rivera</b>\nBcc: x',
    email: 'sam@example.com',
    phone: null,
    zip: '55124',
    payload: { 'Full name': 'Sam <b>Rivera</b>' },
    utm: { utm_source: 'google' },
    isTest: false,
    ipHash: null,
  }

  it('escapes submitted values and keeps the subject on one line', () => {
    const email = buildApplicationEmail({ cityName: 'Minneapolis', place: 'Minneapolis, MN', application: app, dashboardUrl: null })
    expect(email.subject).toBe('[Ivy Cleans Minneapolis] New cleaning provider application — Sam <b>Rivera</b> Bcc: x')
    expect(email.html).not.toContain('<b>Rivera')
    expect(email.text).toContain('utm_source: google')
  })

  it('passes the contractor wording check', () => {
    const email = buildApplicationEmail({ cityName: 'Minneapolis', place: 'Minneapolis, MN', application: { ...app, name: 'Sam', payload: {} }, dashboardUrl: 'https://x/admin' })
    expect(blockedTerms(`${email.subject}\n${email.text}`)).toEqual([])
  })
})

describe('orderedAnswers', () => {
  it('puts the answers back in the order the form asks them', async () => {
    const { orderedAnswers } = await import('@/server/recruiting/schema')
    const stored = { 'Crew size': '3', Email: 'a@b.co', 'Business name': 'X', Extra: 'y' }
    expect(orderedAnswers('partner', stored).map(([l]) => l)).toEqual(['Business name', 'Email', 'Crew size', 'Extra'])
  })
})
