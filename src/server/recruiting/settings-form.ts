// src/server/recruiting/settings-form.ts
// Sites → Settings → Recruiting: form text -> the ops.recruiting value parseRecruitingOps checks. Pure.
import type { RecruitingOps } from './config'

const str = (form: FormData, key: string) => {
  const v = form.get(key)
  return typeof v === 'string' ? v.trim() : ''
}

const num = (form: FormData, key: string): number | undefined => {
  const v = str(form, key).replace(/[$,%\s]/g, '')
  if (v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : Number.NaN
}

const lines = (form: FormData, key: string) =>
  str(form, key)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

/** The value to validate; `previous` keeps the posted date of an opening that stays open. */
export function recruitingFromForm(form: FormData, previous: RecruitingOps | undefined, today: string): Record<string, unknown> {
  const openingStatus = str(form, 'openingStatus') || 'list_only'
  const stillOpen = previous?.openingStatus === 'open' && previous.openingPostedOn
  const value: Record<string, unknown> = {
    enabled: form.get('enabled') === 'on',
    payModel: str(form, 'payModel') || 'per_job',
    payPerJobLow: num(form, 'payPerJobLow'),
    payPerJobHigh: num(form, 'payPerJobHigh'),
    payPercent: num(form, 'payPercent'),
    jobsPerWeek: num(form, 'jobsPerWeek'),
    jobTypes: lines(form, 'jobTypes'),
    openingStatus,
    openingValidThrough: str(form, 'openingValidThrough') || undefined,
    openingPostedOn: openingStatus === 'open' ? (stillOpen ? previous!.openingPostedOn : today) : undefined,
    cleanerRequirements: lines(form, 'cleanerRequirements'),
    partnerVolumePerWeek: num(form, 'partnerVolumePerWeek'),
    partnerRequirements: lines(form, 'partnerRequirements'),
    partnerRateLow: num(form, 'partnerRateLow'),
    partnerRateHigh: num(form, 'partnerRateHigh'),
    legalReviewedBy: str(form, 'legalReviewedBy') || undefined,
    legalReviewedOn: str(form, 'legalReviewedOn') || undefined,
  }
  // the pay fields of the model not chosen are dropped, so a stale value never reaches the page
  if (value.payModel === 'per_job') delete value.payPercent
  else {
    delete value.payPerJobLow
    delete value.payPerJobHigh
  }
  if (openingStatus !== 'open') delete value.openingValidThrough
  for (const [k, v] of Object.entries(value)) if (v === undefined) delete value[k]
  return value
}
