'use client'

import { useActionState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Textarea } from '@/components/ui/textarea'
import { SubmitButton } from '@/app/admin/_components/submit-button'
import { saveApplicationNotesAction } from '../actions'

type SaveState = { savedAt: number } | null

export function ApplicationNotesForm({ id, notes }: { id: string; notes: string }) {
  const [state, formAction] = useActionState<SaveState, FormData>(async (_prev, formData) => {
    await saveApplicationNotesAction(id, formData)
    return { savedAt: Date.now() }
  }, null)
  const savedAt = useRef<number | null>(null)

  useEffect(() => {
    if (state && state.savedAt !== savedAt.current) {
      savedAt.current = state.savedAt
      toast.success('Notes saved', { id: 'application-notes' })
    }
  }, [state])

  return (
    <form action={formAction} className="space-y-3">
      <Textarea name="notes" rows={4} defaultValue={notes} placeholder="Call notes, next steps" aria-label="Notes" />
      <SubmitButton pendingLabel="Saving">Save notes</SubmitButton>
    </form>
  )
}
