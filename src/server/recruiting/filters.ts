// src/server/recruiting/filters.ts
// URL search params -> a validated ApplicationQuery, and back. Anything unknown is dropped, never trusted.
import { APPLICATION_KINDS, APPLICATION_STATUSES, type ApplicationKind, type ApplicationQuery, type ApplicationStatus } from './types'

type Params = Record<string, string | string[] | undefined>

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export function parseApplicationQuery(params: Params): ApplicationQuery {
  const kind = one(params.kind)
  const status = one(params.status)
  const city = one(params.city)
  return {
    kind: (APPLICATION_KINDS as readonly string[]).includes(kind) ? (kind as ApplicationKind) : null,
    status: (APPLICATION_STATUSES as readonly string[]).includes(status) ? (status as ApplicationStatus) : null,
    city: /^[a-z0-9-]{1,60}$/.test(city) ? city : null,
    q: one(params.q).trim().slice(0, 100),
  }
}

/** The list URL with one filter changed (null clears it). */
export function applicationsHref(base: string, query: ApplicationQuery, key: keyof ApplicationQuery, value: string | null): string {
  const next = { ...query, [key]: value ?? (key === 'q' ? '' : null) }
  const params = new URLSearchParams()
  if (next.kind) params.set('kind', next.kind)
  if (next.status) params.set('status', next.status)
  if (next.city) params.set('city', next.city)
  if (next.q) params.set('q', next.q)
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}
