import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, TriangleAlert } from 'lucide-react'
import { getApplication } from '@/server/recruiting/store'
import { orderedAnswers } from '@/server/recruiting/schema'
import { KIND_LABEL, type ApplicationRecord } from '@/server/recruiting/types'
import { ADMIN_APPLICATIONS } from '@/server/auth/admin-routes'
import { requireSession } from '@/server/auth/auth-server'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Panel, Pill } from '@/app/admin/_components/ui'
import { ApplicationStatusChip } from '../status-chip'
import { placeLabel, placesFor } from '../places'
import { ApplicationStatusSelect } from './status-select'
import { ApplicationNotesForm } from './notes-form'

// force-dynamic: a status change must show immediately. No generateMetadata: an applicant's name is PII.
export const dynamic = 'force-dynamic'

const backLink =
  'inline-flex min-h-11 cursor-pointer items-center rounded-sm text-[0.85rem] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:min-h-0'

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession()
  const { id } = await params

  let app: ApplicationRecord | null
  try {
    app = await getApplication(id)
  } catch (err) {
    console.error('ApplicationDetailPage: getApplication failed:', err)
    return (
      <>
        <h1 className="mb-6 text-[1.4rem] font-semibold tracking-tight">Application</h1>
        <Alert variant="destructive">
          <TriangleAlert className="size-4" aria-hidden="true" />
          <AlertTitle>Application data is unavailable.</AlertTitle>
          <AlertDescription>The database could not be reached, so this application can&rsquo;t be shown. Reload in a moment.</AlertDescription>
        </Alert>
        <Link href={ADMIN_APPLICATIONS} className={`${backLink} mt-4`}>
          Back to all applications
        </Link>
      </>
    )
  }
  if (!app) notFound()

  const places = await placesFor([app.cityKey])
  const title = app.kind === 'partner' ? (app.payload['Business name'] ?? app.name ?? 'No name given') : (app.name ?? 'No name given')

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[1.4rem] font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] text-muted-foreground">
            <Pill>{KIND_LABEL[app.kind].toUpperCase()}</Pill>
            <span>{placeLabel(places, app.cityKey)}</span>
            <span>{app.submittedAt.toLocaleString()}</span>
            {app.isTest && <span className="font-semibold text-amber-700">preview submission, not a real applicant</span>}
          </p>
        </div>
        <ApplicationStatusChip status={app.status} />
      </div>

      <Panel title="Contact">
        <dl className="grid gap-3 text-[0.9rem] sm:grid-cols-3">
          <div>
            <dt className="text-[0.75rem] text-muted-foreground uppercase">Phone</dt>
            <dd>{app.phone ? <a className="font-medium hover:underline" href={`tel:${app.phone.replace(/[^\d+]/g, '')}`}>{app.phone}</a> : '—'}</dd>
          </div>
          <div>
            <dt className="text-[0.75rem] text-muted-foreground uppercase">Email</dt>
            <dd className="break-all">{app.email ? <a className="font-medium hover:underline" href={`mailto:${app.email}`}>{app.email}</a> : '—'}</dd>
          </div>
          {app.zip && (
            <div>
              <dt className="text-[0.75rem] text-muted-foreground uppercase">ZIP</dt>
              <dd className="font-medium">{app.zip}</dd>
            </div>
          )}
        </dl>
      </Panel>

      <Panel title="Answers">
        <dl className="divide-y divide-border text-[0.9rem]">
          {orderedAnswers(app.kind, app.payload).map(([label, value]) => (
            <div key={label} className="grid gap-1 py-2 sm:grid-cols-[16rem_1fr] sm:gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium break-words whitespace-pre-wrap">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="Status">
        <ApplicationStatusSelect id={app.id} status={app.status} />
      </Panel>

      <Panel title="Notes">
        <ApplicationNotesForm id={app.id} notes={app.notes} />
      </Panel>

      <Panel title="Source">
        <p className="text-[0.9rem]">
          Page: <span className="font-mono text-[0.85rem]">{app.pagePath}</span>
        </p>
        {app.utm && (
          <p className="mt-1 text-[0.85rem] text-muted-foreground">
            {Object.entries(app.utm).map(([k, v]) => `${k}=${v}`).join(' · ')}
          </p>
        )}
        {app.emailStatus === 'failed' && (
          <p className="mt-2 text-[0.85rem] text-destructive">The notification email failed: {app.emailError}</p>
        )}
      </Panel>

      <Link href={ADMIN_APPLICATIONS} className={backLink}>
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back to all applications
      </Link>
    </>
  )
}
