'use client'

// The Applications list, built the same way as the Leads list: header bar with the filters and a live search, the
// table, and the detail in a side sheet. Time strings come pre-rendered from the server (no hydration mismatch).
// /applications/<id> still exists for the email's "Open in dashboard" link.
import { useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Inbox, Search, SearchX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { KIND_LABEL, type ApplicationRecord } from '@/server/recruiting/types'
import { ADMIN_APPLICATIONS } from '@/server/auth/admin-routes'
import { EmptyState, Pill, initials } from '@/app/admin/_components/ui'
import { ApplicationStatusChip } from './status-chip'
import { ApplicationStatusSelect } from './[id]/status-select'
import { ApplicationNotesForm } from './[id]/notes-form'

const PAGE_SIZE = 50

export type ApplicationRow = {
  app: ApplicationRecord
  /** The answers in form order. */
  answers: [string, string][]
  /** "Minneapolis, MN" */
  site: string
  submittedLabel: string
  /** "Dec 2, 2026" / "1:42 AM", Central time, server-rendered. */
  submitted: { date: string; time: string }
  submittedExact: string
}

const nameOf = (a: ApplicationRecord) => (a.kind === 'partner' ? (a.payload['Business name'] ?? a.name) : a.name)

export function ApplicationsTable({
  rows,
  filters,
  filtersActive,
}: {
  rows: ApplicationRow[]
  filters: ReactNode
  filtersActive: boolean
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q === '') return rows
    return rows.filter(({ app, site }) =>
      [nameOf(app), app.name, app.email, app.phone, app.zip, site]
        .filter((v): v is string => typeof v === 'string' && v !== '')
        .some((v) => v.toLowerCase().includes(q)),
    )
  }, [rows, search])

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * PAGE_SIZE
  const paged = visible.slice(start, start + PAGE_SIZE)
  const selected = useMemo(() => rows.find((r) => r.app.id === selectedId) ?? null, [rows, selectedId])
  const searching = search.trim() !== ''

  function changeSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[0.95rem] font-semibold">All applications</h2>
            {filters}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
              placeholder="Search name, email, phone, ZIP"
              aria-label="Search applications"
              className="pl-9"
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={searching || filtersActive ? SearchX : Inbox}
              title={searching ? 'No applications match this search' : filtersActive ? 'No applications match these filters' : 'No applications yet'}
              description={
                searching
                  ? 'Try a shorter search, or clear it to see every application again.'
                  : filtersActive
                    ? 'Try widening or clearing a filter above.'
                    : 'When someone uses “Become a Cleaning Provider” or sends a partner request, it shows up here.'
              }
              action={
                searching ? (
                  <Button variant="outline" size="sm" onClick={() => changeSearch('')}>
                    Clear search
                  </Button>
                ) : filtersActive ? (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={ADMIN_APPLICATIONS}>Clear filters</Link>
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden lg:table-cell">Site</TableHead>
                    <TableHead className="hidden text-right lg:table-cell">Submitted</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.map(({ app, site, submittedLabel, submitted }) => (
                    <TableRow
                      key={app.id}
                      onClick={() => setSelectedId(app.id)}
                      data-state={app.id === selectedId ? 'selected' : undefined}
                      className="cursor-pointer"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-[0.7rem] font-semibold text-amber-800">
                            {initials(nameOf(app))}
                          </span>
                          <span className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedId(app.id)}
                              className="block max-w-full cursor-pointer truncate rounded-sm text-left font-medium outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                              {nameOf(app) ?? 'No name given'}
                              {app.isTest && <span className="ml-2 text-[0.7rem] font-semibold text-amber-700">PREVIEW</span>}
                            </button>
                            <span className="block truncate text-[0.75rem] text-muted-foreground">{app.email ?? app.phone ?? 'No contact info'}</span>
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Pill>{KIND_LABEL[app.kind].toUpperCase()}</Pill>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <span className="flex flex-wrap items-center gap-1 text-[0.8rem] text-muted-foreground">
                          <Pill>{site}</Pill>
                          {app.emailStatus === 'failed' && (
                            <Badge variant="danger" className="text-[0.65rem]">
                              email not sent
                            </Badge>
                          )}
                        </span>
                      </TableCell>
                      <TableCell className="hidden text-right whitespace-nowrap lg:table-cell" title={submittedLabel}>
                        <span className="block text-[0.85rem]">{submitted.date}</span>
                        <span className="block text-[0.75rem] text-muted-foreground">{submitted.time}</span>
                      </TableCell>
                      <TableCell>
                        <ApplicationStatusChip status={app.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col gap-3 p-4 md:hidden">
              {paged.map(({ app, site, submittedLabel }) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedId(app.id)}
                  className="flex cursor-pointer flex-col gap-2 rounded-lg border border-border bg-card p-4 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium">{nameOf(app) ?? 'No name given'}</span>
                    <ApplicationStatusChip status={app.status} />
                  </span>
                  <span className="flex flex-wrap items-center gap-1 text-[0.8rem] text-muted-foreground">
                    <Pill>{KIND_LABEL[app.kind].toUpperCase()}</Pill>
                    <Pill>{site}</Pill>
                  </span>
                  <span className="flex items-center justify-between gap-2 text-[0.85rem]">
                    <span>{app.email ?? app.phone ?? 'No contact info'}</span>
                    <span className="text-[0.75rem] whitespace-nowrap text-muted-foreground">{submittedLabel}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-3">
              <p className="text-[0.8rem] text-muted-foreground">
                Showing {start + 1}–{start + paged.length} of {visible.length}
              </p>
              {pageCount > 1 && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    Previous
                  </Button>
                  <span className="text-[0.8rem] text-muted-foreground">
                    Page {currentPage} of {pageCount}
                  </span>
                  <Button variant="outline" size="sm" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>
                    Next
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
          {selected && (
            <>
              <SheetHeader className="border-b border-border">
                <SheetTitle className="text-[1.05rem]">{nameOf(selected.app) ?? 'No name given'}</SheetTitle>
                <SheetDescription asChild>
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Pill>{KIND_LABEL[selected.app.kind].toUpperCase()}</Pill>
                    <Pill>{selected.site}</Pill>
                    <ApplicationStatusChip status={selected.app.status} />
                    <span className="text-[0.8rem]">{selected.submittedExact}</span>
                  </span>
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6 px-4 py-5">
                <dl className="divide-y divide-border rounded-lg border border-border text-[0.85rem]">
                  {selected.answers.map(([label, value]) => (
                    <div key={label} className="grid gap-1 px-3 py-2 sm:grid-cols-[13rem_1fr] sm:gap-3">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="font-medium break-words whitespace-pre-wrap">
                        {label === 'Email' || label === 'Mobile number' || label === 'Phone' ? (
                          <a className="hover:underline" href={label === 'Email' ? `mailto:${value}` : `tel:${value.replace(/[^\d+]/g, '')}`}>
                            {value}
                          </a>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div>
                  <h3 className="mb-2.5 text-[0.7rem] font-medium tracking-widest text-muted-foreground uppercase">Status</h3>
                  <ApplicationStatusSelect key={`status-${selected.app.id}`} id={selected.app.id} status={selected.app.status} />
                </div>

                <div>
                  <h3 className="mb-2.5 text-[0.7rem] font-medium tracking-widest text-muted-foreground uppercase">Notes</h3>
                  <ApplicationNotesForm key={selected.app.id} id={selected.app.id} notes={selected.app.notes} />
                </div>

                <div>
                  <h3 className="mb-2.5 text-[0.7rem] font-medium tracking-widest text-muted-foreground uppercase">Source</h3>
                  <p className="text-[0.85rem]">
                    Page: <span className="font-mono text-[0.8rem]">{selected.app.pagePath}</span>
                  </p>
                  {selected.app.utm && (
                    <p className="mt-1 text-[0.8rem] text-muted-foreground">
                      {Object.entries(selected.app.utm).map(([k, v]) => `${k}=${v}`).join(' · ')}
                    </p>
                  )}
                  <p className="mt-1 text-[0.85rem]">
                    Email status: <strong>{selected.app.emailStatus}</strong>
                    {selected.app.emailError && <span className="ml-2 text-destructive">{selected.app.emailError}</span>}
                  </p>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
