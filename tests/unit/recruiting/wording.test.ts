import { describe, expect, it } from 'vitest'
import { blockedTerms, blockedTermsInValues, missingStatements } from '@/server/recruiting/wording'
import { blockedStateMessage, isBlockedState, stateTier } from '@/server/recruiting/states'

describe('blockedTerms', () => {
  it('names each blocked term from the spec, with plurals and verb forms', () => {
    const seeded: Record<string, string> = {
      employee: 'Our employees love it',
      employer: 'an equal opportunity employer',
      employment: 'steady employment',
      staff: 'join our staff',
      hire: 'we are hiring now',
      'W-2': 'a W2 role',
      wage: 'a fair wage',
      salary: 'salaried position',
      overtime: 'overtime available',
      shift: 'morning shifts',
      supervisor: 'your supervisor checks in',
      manager: 'talk to a manager',
      uniform: 'uniforms included',
      'training provided': 'training provided on day one',
      'paid training': 'paid training',
      'we train': 'we train you',
      'supplies provided': 'supplies provided',
      'equipment provided': 'equipment is provided',
      benefits: 'great benefits',
      'paid time off': 'paid time off',
      PTO: 'two weeks PTO',
      'sick leave': 'sick leave',
    }
    for (const [term, text] of Object.entries(seeded)) {
      expect(blockedTerms(text), text).toContain(term)
    }
  })

  it('allows "jobs" and contractor wording', () => {
    expect(blockedTerms('House cleaning jobs for independent contractors. Choose the jobs you want.')).toEqual([])
  })

  it('allows "schedule" only where the cleaner sets it', () => {
    expect(blockedTerms('Set your own schedule.')).toEqual([])
    expect(blockedTerms('Work around your schedule.')).toEqual([])
    expect(blockedTerms('We schedule you for mornings.')).toEqual(['schedule'])
    expect(blockedTerms('A fixed schedule every week.')).toEqual(['schedule'])
  })

  it('checks JSON-LD values but not property names', () => {
    expect(blockedTermsInValues({ '@type': 'JobPosting', employmentType: 'CONTRACTOR', hiringOrganization: { name: 'Ivy Cleans' } })).toEqual([])
    expect(blockedTermsInValues({ description: 'Join our staff' })).toEqual(['staff'])
  })
})

describe('missingStatements', () => {
  const complete = {
    title: 'House Cleaning Jobs in Edina, MN for Independent Contractors',
    opening: 'Ivy Cleans works with independent contractors.',
    body: [
      'You earn $90 to $140 per job.',
      'You choose which jobs to accept and set your own availability.',
      'You bring your own supplies and equipment.',
      'You are free to work for other companies and keep your own clients.',
      'We set standards for the finished result, not the method.',
    ].join(' '),
  }

  it('passes a page with every required statement', () => {
    expect(missingStatements(complete)).toEqual([])
  })

  it('names each statement that is missing', () => {
    expect(missingStatements({ ...complete, title: 'Cleaning work', opening: 'Join us.' })).toEqual([
      '"independent contractor" in the title or first paragraph',
    ])
    expect(missingStatements({ ...complete, body: '' })).toHaveLength(5)
  })
})

describe('states', () => {
  it('blocks the five owner states, case-insensitive', () => {
    for (const st of ['CA', 'ma', 'NJ', 'CT', 'VT']) expect(isBlockedState(st)).toBe(true)
    expect(isBlockedState('MN')).toBe(false)
    expect(blockedStateMessage('ca')).toBe('Ivy Cleans does not build sites or recruiting pages in California.')
  })

  it('tiers states, unknown ones waiting for legal review', () => {
    expect(stateTier('VT')).toBe('blocked')
    expect(stateTier('MN')).toBe('standard')
    expect(stateTier('FL')).toBe('standard')
    expect(stateTier('IL')).toBe('unemployment_risk')
    expect(stateTier('OH')).toBe('attorney_review')
  })
})
