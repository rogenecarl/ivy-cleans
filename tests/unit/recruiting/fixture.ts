import minneapolis from '@content/minneapolis.json'
import type { CityContent } from '@/server/content/types'
import type { RecruitingOps } from '@/server/recruiting/config'
import { JOBS_LOCAL_SLOT, PARTNER_LOCAL_SLOT } from '@/server/recruiting/config'

export const SETTINGS: RecruitingOps = {
  enabled: true,
  payModel: 'per_job',
  payPerJobLow: 90,
  payPerJobHigh: 140,
  jobsPerWeek: 30,
  jobTypes: ['Standard cleaning', 'Deep cleaning', 'Move-out cleaning'],
  openingStatus: 'open',
  openingValidThrough: '2099-12-31',
  openingPostedOn: '2026-12-01',
  cleanerRequirements: ['A smartphone for job offers'],
  partnerVolumePerWeek: 20,
  partnerRequirements: ['General liability insurance', 'A registered business'],
}

const LOCAL = 'Local text for this area, written for cleaners who live nearby. '.repeat(20).trim()

/** Minneapolis with recruiting enabled and local text on its job page and partner page. */
export function recruitingCity(overrides: Partial<RecruitingOps> = {}, extra: Partial<CityContent> = {}): CityContent {
  const base = minneapolis as unknown as CityContent
  return {
    ...base,
    status: 'live',
    ops: { ...(base.ops ?? {}), recruiting: { ...SETTINGS, ...overrides } },
    sections: {
      // only the fixture's own recruiting text, whatever the content file holds
      ...Object.fromEntries(Object.entries(base.sections).filter(([k]) => !k.startsWith('recruit.'))),
      [JOBS_LOCAL_SLOT]: `Jobs: ${LOCAL}`,
      [PARTNER_LOCAL_SLOT]: `Partners: ${LOCAL}`,
    },
    ...extra,
  }
}
