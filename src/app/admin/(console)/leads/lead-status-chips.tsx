import { CalendarCheck, Clock, FileText, Inbox, Phone, XCircle, type LucideIcon } from 'lucide-react'
import { LEAD_STATUSES, type LeadQuery, type LeadStatusCounts } from '@/server/leads/types'
import { StatTile } from '@/app/admin/_components/ui'
import { filterHref } from './logic'

// The pipeline as stat cards that are also the status filter: each count says how many rows the click would leave.
// Every stage rendered, zeros included, in pipeline order. Plain links, no hooks.

const TILE: Record<(typeof LEAD_STATUSES)[number], { label: string; icon: LucideIcon; accent: string }> = {
  new: { label: 'New', icon: Clock, accent: 'bg-[#fcefe9] text-[#bf360c] ring-[#f5d2c4]' },
  contacted: { label: 'Contacted', icon: Phone, accent: 'bg-amber-50 text-amber-700 ring-amber-100' },
  quoted: { label: 'Quoted', icon: FileText, accent: 'bg-violet-50 text-violet-700 ring-violet-100' },
  booked: { label: 'Booked', icon: CalendarCheck, accent: 'bg-[#eef7f4] text-[#37745f] ring-[#cfe7dd]' },
  lost: { label: 'Lost', icon: XCircle, accent: 'bg-muted text-muted-foreground ring-border' },
}

export function StatusChips({ query, counts }: { query: LeadQuery; counts: LeadStatusCounts }) {
  const total = LEAD_STATUSES.reduce((sum, status) => sum + counts[status], 0)

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Filter by status">
      {/* explicit "All": an unlabelled toggle isn't discoverable */}
      <StatTile
        href={filterHref(query, 'status', null)}
        label="All leads"
        value={total}
        icon={Inbox}
        accent="bg-sky-50 text-sky-700 ring-sky-100"
        active={query.status === null}
      />
      {LEAD_STATUSES.map((status) => (
        <StatTile
          key={status}
          href={filterHref(query, 'status', status)}
          label={TILE[status].label}
          value={counts[status]}
          icon={TILE[status].icon}
          accent={TILE[status].accent}
          active={query.status === status}
        />
      ))}
    </div>
  )
}
