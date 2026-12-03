import { Badge } from '@/components/ui/badge'
import type { ApplicationStatus } from '@/server/recruiting/types'

const CHIP: Record<ApplicationStatus, { label: string; variant: 'info' | 'warning' | 'success' | 'secondary' }> = {
  new: { label: 'NEW', variant: 'info' },
  reviewing: { label: 'REVIEWING', variant: 'warning' },
  approved: { label: 'APPROVED', variant: 'success' },
  declined: { label: 'DECLINED', variant: 'secondary' },
}

export function ApplicationStatusChip({ status }: { status: ApplicationStatus }) {
  const chip = CHIP[status]
  return (
    <Badge variant={chip.variant} className="rounded-full px-2.5 text-[0.7rem] font-semibold tracking-wide">
      {chip.label}
    </Badge>
  )
}
