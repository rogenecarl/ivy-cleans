// src/server/recruiting/config.ts
// A city's recruiting settings (ops.recruiting, owner-entered) and the derived view every recruiting page reads.
import { z } from 'zod'
import type { CityContent, Suburb } from '@/server/content/types'
import { citySlug } from '@/server/content/interpolate'
import { isBlockedState, stateTier, type StateTier } from './states'
import { blockedTerms } from './wording'
import { researchAreaText, researchJobsText, researchPartnerText } from './research-text'

const money = z.number().int().positive().max(100_000)
const list = z.array(z.string().trim().min(1).max(200)).max(20)
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD')

export const RecruitingOpsSchema = z
  .object({
    enabled: z.boolean(),
    payModel: z.enum(['per_job', 'percent_of_job']),
    payPerJobLow: money.optional(),
    payPerJobHigh: money.optional(),
    payPercent: z.number().int().min(1).max(100).optional(),
    jobsPerWeek: z.number().int().nonnegative().max(10_000).optional(),
    jobTypes: list,
    openingStatus: z.enum(['open', 'list_only']),
    openingValidThrough: isoDate.optional(),
    /** When the current opening was posted; JobPosting's datePosted. */
    openingPostedOn: isoDate.optional(),
    cleanerRequirements: list,
    partnerVolumePerWeek: z.number().int().nonnegative().max(10_000).optional(),
    partnerRequirements: list,
    partnerRateLow: money.optional(),
    partnerRateHigh: money.optional(),
    legalReviewedBy: z.string().trim().max(200).optional(),
    legalReviewedOn: isoDate.optional(),
  })
  .strict()
  .superRefine((r, ctx) => {
    if (r.payModel === 'per_job' && (r.payPerJobLow === undefined || r.payPerJobHigh === undefined)) {
      ctx.addIssue({ code: 'custom', message: 'per-job pay needs a low and a high amount' })
    }
    if (r.payModel === 'per_job' && r.payPerJobLow !== undefined && r.payPerJobHigh !== undefined && r.payPerJobLow > r.payPerJobHigh) {
      ctx.addIssue({ code: 'custom', message: 'the low pay amount is above the high one' })
    }
    if (r.payModel === 'percent_of_job' && r.payPercent === undefined) {
      ctx.addIssue({ code: 'custom', message: 'percentage pay needs a percent' })
    }
    if (r.openingStatus === 'open' && (r.openingValidThrough === undefined || r.openingPostedOn === undefined)) {
      ctx.addIssue({ code: 'custom', message: 'an open opening needs a posted date and a "valid through" date' })
    }
    const terms = blockedTerms([...r.jobTypes, ...r.cleanerRequirements, ...r.partnerRequirements].join('\n'))
    if (terms.length > 0) {
      ctx.addIssue({ code: 'custom', message: `these words can't be used on contractor pages: ${terms.join(', ')}` })
    }
  })

export type RecruitingOps = z.infer<typeof RecruitingOpsSchema>

export function parseRecruitingOps(value: unknown): { ok: true; value: RecruitingOps } | { ok: false; error: string } {
  const parsed = RecruitingOpsSchema.safeParse(value)
  if (parsed.success) return { ok: true, value: parsed.data }
  return { ok: false, error: parsed.error.issues.map((i) => i.message).join('; ') }
}

/** "minneapolis-mn": one job page and one partner page per site, named after the site's own city. */
export function siteSlugFor(c: Pick<CityContent, 'city' | 'state'>): string {
  return `${citySlug(c.city)}-${c.state.toLowerCase()}`
}

/** The old hub path; it forwards to the site's job page. */
export const JOBS_HUB_PATH = '/cleaning-jobs'
export const jobPath = (slug: string) => `${JOBS_HUB_PATH}/${slug}`
export const partnerPath = (slug: string) => `/cleaning-subcontract-work/${slug}`

export const JOBS_LOCAL_SLOT = 'recruit.jobs.local'
export const PARTNER_LOCAL_SLOT = 'recruit.partner.local'

export type Recruiting = {
  settings: RecruitingOps
  tier: StateTier
  /** Opening is live: status open and the valid-through date not passed. */
  open: boolean
  /** Solo-cleaner page may render (an attorney-review state needs a recorded legal review). */
  soloAllowed: boolean
  /** Both pages share it: `minneapolis-mn`. */
  slug: string
  /** The solo-cleaner page, when it may render and its local text exists. */
  jobs: { local: string } | null
  /** The partner page, when its local text exists. */
  partner: { local: string } | null
  /** One job page per area the site serves (programmatic, like PeakTransport's city pages); empty without `jobs`. */
  areaPages: AreaJobPage[]
}

export type AreaJobPage = { area: Suburb; slug: string; local: string }

/** Where an area's hand-written job-page text lives; without it the paragraph comes from research. */
export const areaJobSlot = (areaSlug: string) => `recruit.${areaSlug}.local`

/** "edina-mn": named from the area, since stored area slugs carry old WordPress prefixes. */
export function areaJobSlugFor(area: Pick<Suburb, 'name'>, state: string): string {
  return `${citySlug(area.name)}-${state.toLowerCase()}`
}

function today(now: Date): string {
  return now.toISOString().slice(0, 10)
}

const text = (c: CityContent, slot: string): string | null => {
  const v = c.sections[slot]
  return typeof v === 'string' && v.trim() !== '' ? v : null
}

/** The recruiting view for a site, or null when it has no enabled, valid settings or sits in a blocked state. */
export function recruitingFor(c: CityContent, now: Date = new Date()): Recruiting | null {
  if (isBlockedState(c.state)) return null
  const raw = c.ops?.recruiting
  if (raw === undefined) return null
  const parsed = parseRecruitingOps(raw)
  if (!parsed.ok || !parsed.value.enabled) return null
  const settings = parsed.value

  const tier = stateTier(c.state)
  const soloAllowed = tier !== 'attorney_review' || Boolean(settings.legalReviewedOn)
  const open =
    settings.openingStatus === 'open' &&
    settings.openingValidThrough !== undefined &&
    settings.openingValidThrough >= today(now)

  // hand-written text wins; otherwise the paragraph is assembled from the city's research
  const jobsLocal = text(c, JOBS_LOCAL_SLOT) ?? researchJobsText(c)
  const partnerLocal = text(c, PARTNER_LOCAL_SLOT) ?? researchPartnerText(c)
  const jobs = soloAllowed && settings.cleanerRequirements.length > 0 && jobsLocal ? { local: jobsLocal } : null
  const partner = settings.partnerRequirements.length > 0 && partnerLocal ? { local: partnerLocal } : null

  if (jobs === null && partner === null) return null
  const slug = siteSlugFor(c)

  const areaPages: AreaJobPage[] = []
  if (jobs) {
    const taken = new Set([slug])
    for (const area of c.research.suburbs) {
      const areaSlug = areaJobSlugFor(area, c.state)
      if (taken.has(areaSlug)) continue
      const local = text(c, areaJobSlot(area.slug)) ?? researchAreaText(c, area)
      if (!local) continue
      taken.add(areaSlug)
      areaPages.push({ area, slug: areaSlug, local })
    }
  }

  return { settings, tier, open, soloAllowed, slug, jobs, partner, areaPages }
}

export function payLine(s: RecruitingOps): string {
  if (s.payModel === 'percent_of_job') return `${s.payPercent}% of each job`
  return `$${s.payPerJobLow} to $${s.payPerJobHigh} per job`
}
