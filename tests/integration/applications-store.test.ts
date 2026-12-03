// tests/integration/applications-store.test.ts
// The applications store against the real Neon database. Every row uses a `ztest-` cityKey and afterAll deletes
// them unconditionally. Skipped when DATABASE_URL is absent.
import { afterAll, describe, expect, it } from 'vitest'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@/generated/prisma/client'
import {
  ApplicationNotFoundError,
  applicationStatusCounts,
  countRecentApplicationsByIpHash,
  createApplication,
  getApplication,
  listApplications,
  markApplicationEmail,
  setApplicationNotes,
  setApplicationStatus,
} from '@/server/recruiting/store'
import type { ApplicationInput } from '@/server/recruiting/types'

const CITY = 'ztest-recruit'
const prisma = new PrismaClient({ adapter: new PrismaPg(new Pool({ connectionString: process.env.DATABASE_URL })) })

const input = (over: Partial<ApplicationInput> = {}): ApplicationInput => ({
  cityKey: CITY,
  kind: 'provider',
  pagePath: '/cleaning-jobs/ztest-mn',
  name: 'Ztest Applicant',
  email: 'ztest@example.com',
  phone: '612-555-0100',
  zip: '55124',
  payload: { 'Full name': 'Ztest Applicant' },
  utm: { utm_source: 'test' },
  isTest: false,
  ipHash: 'ztest-hash',
  ...over,
})

describe.skipIf(!process.env.DATABASE_URL)('applications store (Neon)', () => {
  afterAll(async () => {
    await prisma.application.deleteMany({ where: { cityKey: { startsWith: 'ztest-' } } })
    await prisma.$disconnect()
  })

  it('creates, reads back, updates and lists an application', async () => {
    const saved = await createApplication(input())
    expect(saved).toMatchObject({ status: 'new', emailStatus: 'pending', utm: { utm_source: 'test' } })

    await markApplicationEmail(saved.id, 'sent', null)
    await setApplicationStatus(saved.id, 'reviewing')
    await setApplicationNotes(saved.id, 'called back')
    expect(await getApplication(saved.id)).toMatchObject({ status: 'reviewing', notes: 'called back', emailStatus: 'sent' })

    await createApplication(input({ kind: 'partner', name: 'Ztest Partner', zip: null }))
    const providers = await listApplications({ kind: 'provider', status: null, city: CITY, q: '' })
    expect(providers.map((a) => a.kind)).toEqual(['provider'])
    expect((await listApplications({ kind: null, status: null, city: CITY, q: 'partner' })).map((a) => a.name)).toEqual(['Ztest Partner'])
    expect(await applicationStatusCounts({ kind: null, status: 'new', city: CITY, q: '' })).toEqual({ new: 1, reviewing: 1, approved: 0, declined: 0 })
    expect(await countRecentApplicationsByIpHash('ztest-hash', 60_000)).toBe(2)
  })

  it('reports a missing row as ApplicationNotFoundError', async () => {
    await expect(setApplicationStatus('00000000-0000-0000-0000-000000000000', 'approved')).rejects.toBeInstanceOf(ApplicationNotFoundError)
  })
})
