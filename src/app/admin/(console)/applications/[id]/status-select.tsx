'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { APPLICATION_STATUSES, type ApplicationStatus } from '@/server/recruiting/types'
import { setApplicationStatusAction } from '../actions'

export function ApplicationStatusSelect({ id, status }: { id: string; status: ApplicationStatus }) {
  const [value, setValue] = useState<ApplicationStatus>(status)
  const [isPending, startTransition] = useTransition()

  function handleChange(next: string) {
    const nextStatus = next as ApplicationStatus
    const previous = value
    setValue(nextStatus)
    startTransition(async () => {
      try {
        await setApplicationStatusAction(id, nextStatus)
      } catch {
        setValue(previous)
      }
    })
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={value} onValueChange={handleChange} disabled={isPending}>
        <SelectTrigger aria-label="Application status" className="min-h-11 w-40 capitalize sm:min-h-9">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {APPLICATION_STATUSES.map((s) => (
            <SelectItem key={s} value={s} className="capitalize">
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isPending && (
        <span className="flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Saving
        </span>
      )}
    </div>
  )
}
