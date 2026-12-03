import { CheckCircle2, Clock, Eye, TriangleAlert, Users, XCircle, type LucideIcon } from 'lucide-react'
import { listCities } from '@/server/pipeline/admin-logic'
import { applicationStatusCounts, listApplications } from '@/server/recruiting/store'
import { applicationsHref, parseApplicationQuery } from '@/server/recruiting/filters'
import { APPLICATION_STATUSES, type ApplicationRecord, type ApplicationStatusCounts } from '@/server/recruiting/types'
import { ADMIN_APPLICATIONS } from '@/server/auth/admin-routes'
import { requireSession } from '@/server/auth/auth-server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { StatTile } from '@/app/admin/_components/ui'
import { dateAndTime } from '@/app/admin/_components/when'
import { orderedAnswers } from '@/server/recruiting/schema'
import { ApplicationsTable } from './applications-table'
import { ApplicationFilters } from './application-filters'
import { placeLabel, placesFor } from './places'

// force-dynamic: the list changes with every submission
export const dynamic = 'force-dynamic'

function relative(from: Date): string {
  const mins = Math.round((Date.now() - from.getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} hr ago`
  return `${Math.round(hours / 24)} d ago`
}

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  // own guard: this screen reads applicant PII
  await requireSession()
  const query = { ...parseApplicationQuery(await searchParams), q: '' }
  const cities = await listCities()

  let rows: ApplicationRecord[] = []
  let counts: ApplicationStatusCounts = { new: 0, reviewing: 0, approved: 0, declined: 0 }
  try {
    ;[rows, counts] = await Promise.all([listApplications(query), applicationStatusCounts(query)])
  } catch (err) {
    console.error('ApplicationsPage: reading applications failed:', err)
    return (
      <>
        <h1 className="mb-6 text-[1.4rem] font-semibold tracking-tight">Applications</h1>
        <Alert variant="destructive">
          <TriangleAlert className="size-4" aria-hidden="true" />
          <AlertTitle>Application data is unavailable.</AlertTitle>
          <AlertDescription>The database could not be reached. Check the connection and reload.</AlertDescription>
        </Alert>
      </>
    )
  }

  const places = await placesFor([...rows.map((r) => r.cityKey), ...cities.map((c) => c.key)])
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  const filtersActive = query.kind !== null || query.status !== null || query.city !== null
  const href = (key: Parameters<typeof applicationsHref>[2], value: string | null) => applicationsHref(ADMIN_APPLICATIONS, query, key, value)

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[1.4rem] font-semibold tracking-tight">Applications</h1>
        <p className="mt-1 text-[0.85rem] text-muted-foreground">
          Cleaning providers and partner businesses who applied on your sites. {counts.new} waiting for a first look.
        </p>
      </div>

      {/* status tiles double as the status filter, after the PeakTransport stat pills */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatTile href={href('status', null)} label="Total" value={total} icon={Users} accent="bg-sky-50 text-sky-700 ring-sky-100" active={query.status === null} />
        {APPLICATION_STATUSES.map((s) => (
          <StatTile key={s} href={href('status', s)} label={s[0].toUpperCase() + s.slice(1)} value={counts[s]} icon={TILE[s].icon} accent={TILE[s].accent} active={query.status === s} />
        ))}
      </div>

      <ApplicationsTable
        rows={rows.map((app) => ({
          app,
          answers: orderedAnswers(app.kind, app.payload),
          site: placeLabel(places, app.cityKey),
          submittedLabel: relative(app.submittedAt),
          submitted: dateAndTime(app.submittedAt),
          submittedExact: Object.values(dateAndTime(app.submittedAt)).join(", "),
        }))}
        filtersActive={filtersActive}
        filters={
          <ApplicationFilters
            query={query}
            cities={cities.map((c) => {
              const p = places.get(c.key)
              return { key: c.key, label: p ? `${p.city}, ${p.state}` : c.city }
            })}
          />
        }
      />
    </>
  )
}

const TILE: Record<(typeof APPLICATION_STATUSES)[number], { icon: LucideIcon; accent: string }> = {
  new: { icon: Clock, accent: 'bg-amber-50 text-amber-700 ring-amber-100' },
  reviewing: { icon: Eye, accent: 'bg-violet-50 text-violet-700 ring-violet-100' },
  approved: { icon: CheckCircle2, accent: 'bg-[#eef7f4] text-[#37745f] ring-[#cfe7dd]' },
  declined: { icon: XCircle, accent: 'bg-muted text-muted-foreground ring-border' },
}
