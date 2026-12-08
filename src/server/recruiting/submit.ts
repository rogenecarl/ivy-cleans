// src/server/recruiting/submit.ts
// A public recruiting form submission, every side effect behind an injected port. Mirrors src/server/leads/submit.ts:
// the application is saved BEFORE the email is attempted, so a failed notification never loses an applicant.
import type { DomainsIndex } from '@/server/content/resolve-rewrite'
import type { CityContent } from '@/server/content/types'
import { attributeCity } from '@/server/leads/attribution'
import type { LeadEmail } from '@/server/leads/email'
import type { SendResult } from '@/server/leads/mailer'
import { LEAD_RECIPIENTS } from '@/server/leads/recipients'
import { RATE_WINDOW_MS, hashIp, honeypotFilled, overRateLimit } from '@/server/leads/spam'
import type { EmailStatus } from '@/server/leads/types'
import { jobPath, partnerPath, recruitingFor } from './config'
import { buildApplicationEmail } from './email'
import { APPLICATION_HONEYPOT, parseApplication, parseUtm } from './schema'
import type { ApplicationInput, ApplicationKind, ApplicationRecord } from './types'

export type ApplicationPorts = {
  countRecentByIpHash(ipHash: string, windowMs: number): Promise<number>
  createApplication(input: ApplicationInput): Promise<ApplicationRecord>
  markApplicationEmail(id: string, status: EmailStatus, error: string | null): Promise<void>
  getCity(cityKey: string): Promise<CityContent>
  sendEmail(args: { to: string[]; replyTo: string | null; email: LeadEmail }): Promise<SendResult>
  dashboardUrlFor(id: string): string | null
}

export type ApplicationArgs = {
  form: FormData
  kind: ApplicationKind
  /** The job page's slug (`edina-mn`) or the partner page's; checked against the city's own recruiting pages. */
  pageSlug: string
  host: string
  renderedCityKey: string
  clientIp: string | null
  ipSalt: string | null
  domains: DomainsIndex
}

export type ApplicationResult =
  | { ok: true }
  | { ok: false; error: 'validation'; fieldErrors: Record<string, string> }
  | { ok: false; error: 'rate-limit' | 'storage' | 'closed' }

export async function submitApplication(args: ApplicationArgs, ports: ApplicationPorts): Promise<ApplicationResult> {
  const honeypot = args.form.get(APPLICATION_HONEYPOT)
  if (honeypotFilled(typeof honeypot === 'string' ? honeypot : null)) return { ok: true }

  const ipHash = hashIp(args.clientIp, args.ipSalt)
  const recent = ipHash ? await ports.countRecentByIpHash(ipHash, RATE_WINDOW_MS) : 0
  if (overRateLimit(recent)) return { ok: false, error: 'rate-limit' }

  const { cityKey } = attributeCity(args.host, args.renderedCityKey, args.domains)
  let city: CityContent
  try {
    city = await ports.getCity(cityKey)
  } catch {
    return { ok: false, error: 'closed' }
  }

  // the page the form claims to be on must be one this site currently publishes
  const recruiting = recruitingFor(city)
  const published = args.kind === 'provider' ? recruiting?.jobs : recruiting?.partner
  // the provider form also sits on every area job page
  const areaPage = args.kind === 'provider' ? recruiting?.areaPages.find((p) => p.slug === args.pageSlug) : undefined
  if (!recruiting || !published || (recruiting.slug !== args.pageSlug && !areaPage)) return { ok: false, error: 'closed' }

  const parsed = parseApplication(args.form, args.kind, city.state)
  if (!parsed.ok) return { ok: false, error: 'validation', fieldErrors: parsed.fieldErrors }

  const input: ApplicationInput = {
    cityKey,
    kind: args.kind,
    pagePath: args.kind === 'provider' ? jobPath(areaPage ? areaPage.slug : recruiting.slug) : partnerPath(recruiting.slug),
    name: parsed.fields.name,
    email: parsed.fields.email,
    phone: parsed.fields.phone,
    zip: parsed.fields.zip,
    payload: parsed.fields.payload,
    utm: parseUtm(args.form),
    isTest: city.status !== 'live',
    ipHash,
  }

  let saved: ApplicationRecord
  try {
    saved = await ports.createApplication(input)
  } catch {
    return { ok: false, error: 'storage' }
  }

  // from here on nothing may change the applicant's result; the application is durable
  const place = areaPage ? `${areaPage.area.name}, ${city.state}` : `${city.city}, ${city.state}`
  await notify(saved, input, city.city, place, ports)
  return { ok: true }
}

async function notify(
  saved: ApplicationRecord,
  input: ApplicationInput,
  cityName: string,
  place: string,
  ports: ApplicationPorts,
): Promise<void> {
  try {
    if (input.isTest) {
      await ports.markApplicationEmail(saved.id, 'skipped', 'preview submission')
      return
    }
    const email = buildApplicationEmail({ cityName, place, application: input, dashboardUrl: ports.dashboardUrlFor(saved.id) })
    const result = await ports.sendEmail({ to: [...LEAD_RECIPIENTS], replyTo: input.email, email })
    await ports.markApplicationEmail(saved.id, result.ok ? 'sent' : 'failed', result.ok ? null : result.error)
  } catch (cause) {
    try {
      await ports.markApplicationEmail(saved.id, 'failed', cause instanceof Error ? cause.message : String(cause))
    } catch {
      /* the application is saved; nothing further can be done here */
    }
  }
}
