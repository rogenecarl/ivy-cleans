import { describe, expect, it } from 'vitest'
import { parseRecruitingOps } from '@/server/recruiting/config'
import { recruitingFromForm } from '@/server/recruiting/settings-form'
import { SETTINGS } from './fixture'

function form(values: Record<string, string>): FormData {
  const f = new FormData()
  for (const [k, v] of Object.entries(values)) f.set(k, v)
  return f
}

const filled = {
  enabled: 'on',
  payModel: 'per_job',
  payPerJobLow: '$90',
  payPerJobHigh: '140',
  payPercent: '45',
  jobTypes: 'Standard cleaning\n\nDeep cleaning\n',
  openingStatus: 'open',
  openingValidThrough: '2027-03-31',
  cleanerRequirements: 'A smartphone',
  partnerRequirements: 'Insurance',
}

describe('recruitingFromForm', () => {
  it('turns the form into valid settings, dropping the unused pay model and blank lines', () => {
    const v = recruitingFromForm(form(filled), undefined, '2026-12-03')
    expect(v).toMatchObject({ enabled: true, payPerJobLow: 90, payPerJobHigh: 140, jobTypes: ['Standard cleaning', 'Deep cleaning'], openingPostedOn: '2026-12-03' })
    expect(v).not.toHaveProperty('payPercent')
    expect(parseRecruitingOps(v).ok).toBe(true)
  })

  it('keeps the posted date while the opening stays open, and clears it when closed', () => {
    const kept = recruitingFromForm(form(filled), { ...SETTINGS, openingPostedOn: '2026-11-01' }, '2026-12-03')
    expect(kept.openingPostedOn).toBe('2026-11-01')
    const closed = recruitingFromForm(form({ ...filled, openingStatus: 'list_only' }), SETTINGS, '2026-12-03')
    expect(closed).not.toHaveProperty('openingPostedOn')
    expect(closed).not.toHaveProperty('openingValidThrough')
    expect(parseRecruitingOps(closed).ok).toBe(true)
  })

  it('is refused when a requirement uses a blocked word', () => {
    const v = recruitingFromForm(form({ ...filled, cleanerRequirements: 'Must wear our uniform' }), undefined, '2026-12-03')
    const r = parseRecruitingOps(v)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.error).toContain('uniform')
  })

  it('is refused when a number is not a number', () => {
    expect(parseRecruitingOps(recruitingFromForm(form({ ...filled, payPerJobLow: 'ninety' }), undefined, '2026-12-03')).ok).toBe(false)
  })
})
