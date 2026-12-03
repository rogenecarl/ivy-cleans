// src/server/recruiting/store.ts
// The only module that speaks Prisma for applications. Everything above speaks types.ts.
import { Prisma, type Application as PrismaApplication } from '@/generated/prisma/client'
import { prisma } from '@/server/infra/db'
import { coercePayload } from '@/server/leads/store'
import type { EmailStatus } from '@/server/leads/types'
import type {
  ApplicationInput,
  ApplicationQuery,
  ApplicationRecord,
  ApplicationStatus,
  ApplicationStatusCounts,
} from './types'

export class ApplicationNotFoundError extends Error {
  constructor(id: string) {
    super(`no application with id "${id}"`)
    this.name = 'ApplicationNotFoundError'
  }
}

function isMissingRowError(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025'
}

function toRecord(row: PrismaApplication): ApplicationRecord {
  const utm = coercePayload(row.utm)
  return {
    id: row.id,
    cityKey: row.cityKey,
    kind: row.kind,
    pagePath: row.pagePath,
    name: row.name,
    email: row.email,
    phone: row.phone,
    zip: row.zip,
    payload: coercePayload(row.payload),
    utm: Object.keys(utm).length > 0 ? utm : null,
    status: row.status,
    notes: row.notes,
    emailStatus: row.emailStatus,
    emailError: row.emailError,
    isTest: row.isTest,
    ipHash: row.ipHash,
    submittedAt: row.submittedAt,
    updatedAt: row.updatedAt,
  }
}

export async function createApplication(input: ApplicationInput): Promise<ApplicationRecord> {
  const row = await prisma.application.create({
    data: {
      cityKey: input.cityKey,
      kind: input.kind,
      pagePath: input.pagePath,
      name: input.name,
      email: input.email,
      phone: input.phone,
      zip: input.zip,
      payload: input.payload,
      utm: input.utm ?? Prisma.JsonNull,
      isTest: input.isTest,
      ipHash: input.ipHash,
    },
  })
  return toRecord(row)
}

async function update(id: string, data: Prisma.ApplicationUpdateInput): Promise<void> {
  try {
    await prisma.application.update({ where: { id }, data })
  } catch (err) {
    if (isMissingRowError(err)) throw new ApplicationNotFoundError(id)
    throw err
  }
}

export async function markApplicationEmail(id: string, status: EmailStatus, error: string | null): Promise<void> {
  await update(id, { emailStatus: status, emailError: error })
}

export async function setApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  await update(id, { status })
}

export async function setApplicationNotes(id: string, notes: string): Promise<void> {
  await update(id, { notes })
}

function where(query: ApplicationQuery, withStatus = true): Prisma.ApplicationWhereInput {
  const q = query.q.trim()
  return {
    ...(query.kind ? { kind: query.kind } : {}),
    ...(withStatus && query.status ? { status: query.status } : {}),
    ...(query.city ? { cityKey: query.city } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q } },
            { zip: { startsWith: q } },
          ],
        }
      : {}),
  }
}

export async function listApplications(query: ApplicationQuery, take = 200): Promise<ApplicationRecord[]> {
  const rows = await prisma.application.findMany({ where: where(query), orderBy: { submittedAt: 'desc' }, take })
  return rows.map(toRecord)
}

/** Per-status counts for the chips, under every filter except status itself. */
export async function applicationStatusCounts(query: ApplicationQuery): Promise<ApplicationStatusCounts> {
  const groups = await prisma.application.groupBy({ by: ['status'], where: where(query, false), _count: { _all: true } })
  const counts: ApplicationStatusCounts = { new: 0, reviewing: 0, approved: 0, declined: 0 }
  for (const g of groups) counts[g.status] = g._count._all
  return counts
}

export async function getApplication(id: string): Promise<ApplicationRecord | null> {
  const row = await prisma.application.findUnique({ where: { id } })
  return row ? toRecord(row) : null
}

export async function countRecentApplicationsByIpHash(ipHash: string, windowMs: number): Promise<number> {
  return prisma.application.count({
    where: { ipHash, isTest: false, submittedAt: { gte: new Date(Date.now() - windowMs) } },
  })
}

/** Non-test applications still waiting for a first look, for the dashboard. */
export async function newApplicationCount(): Promise<number> {
  return prisma.application.count({ where: { status: 'new', isTest: false } })
}
