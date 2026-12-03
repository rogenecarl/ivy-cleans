// src/server/recruiting/types.ts
// Shared vocabulary for recruiting applications, free of Prisma types.
import type { EmailStatus } from '@/server/leads/types'

export type ApplicationKind = 'provider' | 'partner'
export type ApplicationStatus = 'new' | 'reviewing' | 'approved' | 'declined'

export const APPLICATION_KINDS: readonly ApplicationKind[] = ['provider', 'partner']
export const APPLICATION_STATUSES: readonly ApplicationStatus[] = ['new', 'reviewing', 'approved', 'declined']

export const KIND_LABEL: Record<ApplicationKind, string> = {
  provider: 'Cleaning provider',
  partner: 'Partner business',
}

export type ApplicationInput = {
  cityKey: string
  kind: ApplicationKind
  pagePath: string
  name: string | null
  email: string | null
  phone: string | null
  zip: string | null
  /** Every submitted field, label-keyed, verbatim. */
  payload: Record<string, string>
  utm: Record<string, string> | null
  isTest: boolean
  ipHash: string | null
}

export type ApplicationRecord = ApplicationInput & {
  id: string
  status: ApplicationStatus
  notes: string
  emailStatus: EmailStatus
  emailError: string | null
  submittedAt: Date
  updatedAt: Date
}

/** A validated console query, produced only by parseApplicationQuery. */
export type ApplicationQuery = {
  kind: ApplicationKind | null
  status: ApplicationStatus | null
  city: string | null
  q: string
}

export type ApplicationStatusCounts = Record<ApplicationStatus, number>
