// Pins the guard in tests/setup-env.ts: a test run on a machine whose .env holds the real accounts must not reach them.
import { describe, expect, it } from 'vitest'
import { buildRouter } from '@/server/pipeline/provision'

describe('tests never reach the live routing store or registrar', () => {
  it('starts without any account settings, whatever .env holds', () => {
    for (const key of ['GLOBAL_CONFIG', 'EDGE_CONFIG', 'GLOBAL_CONFIG_ID', 'VERCEL_TOKEN', 'VERCEL_TEAM_ID', 'PORKBUN_API_KEY', 'PORKBUN_SECRET_KEY']) {
      expect(process.env[key]).toBeUndefined()
    }
  })

  it('has no real Global Config writer to publish into', () => {
    const prior = process.env.STUB_MODEL
    delete process.env.STUB_MODEL
    try {
      expect(buildRouter()).toBeNull()
    } finally {
      if (prior !== undefined) process.env.STUB_MODEL = prior
    }
  })
})
