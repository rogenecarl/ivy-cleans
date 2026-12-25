'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { OpsFields } from '@/server/pipeline/admin-logic'
import { SubmitButton } from '@/app/admin/_components/submit-button'
import { saveOpsAction } from '@/app/admin/(console)/sites/actions'
import { suggestZipsAction } from '@/app/admin/(console)/new/actions'

type SaveState = { savedAt: number } | null

// The About page's facts, editable on a draft or a live city. Same wrapper shape as SettingsForm: a rejected line
// redirects, so no false toast. Every input has defaultValue '' — parseOpsForm rejects an absent field.
export function FactsForm({
  cityKey,
  fields,
  city,
  stateCode,
}: {
  cityKey: string
  fields: OpsFields
  city: string
  stateCode: string
}) {
  const [zipHint, setZipHint] = useState<string[] | null>(null)
  const [state, formAction] = useActionState<SaveState, FormData>(async (_prev, formData) => {
    await saveOpsAction(cityKey, formData)
    return { savedAt: Date.now() }
  }, null)
  const savedAt = useRef<number | null>(null)

  useEffect(() => {
    if (state && state.savedAt !== savedAt.current) {
      savedAt.current = state.savedAt
      toast.success('Facts saved')
    }
  }, [state])

  useEffect(() => {
    suggestZipsAction(city, stateCode)
      .then(setZipHint)
      .catch(() => setZipHint(null))
  }, [city, stateCode])

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="zips" className="mb-1.5">
          ZIP codes you serve
        </Label>
        <Textarea
          id="zips"
          name="zips"
          rows={2}
          defaultValue={fields.zips ?? ''}
          placeholder="77002, 77003, 77004 — commas, spaces or one per line"
        />
        <p className="mt-1 text-[0.75rem] text-muted-foreground">
          Printed as a list on the home page. Anything that isn&rsquo;t five digits is ignored
          rather than guessed at. Census data drops a ZIP that is not real, sits in another state,
          or is more than 40 miles from the city.
        </p>
        {zipHint && zipHint.length > 0 && (
          <p className="mt-1 text-[0.75rem] text-emerald-800" data-role="zip-suggestions">
            Census ZIPs within 40 miles: {zipHint.slice(0, 16).join(', ')}
            {zipHint.length > 16 ? '…' : ''}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="crewLead" className="mb-1.5">
            Crew lead
          </Label>
          <Input
            id="crewLead"
            name="crewLead"
            className="min-h-11 sm:min-h-9"
            defaultValue={fields.crewLead ?? ''}
            placeholder="Maria"
          />
        </div>

        <div>
          <Label htmlFor="servingSince" className="mb-1.5">
            Serving since
          </Label>
          <Input
            id="servingSince"
            name="servingSince"
            className="min-h-11 sm:min-h-9"
            defaultValue={fields.servingSince ?? ''}
            placeholder="2024"
          />
        </div>

        <div>
          <Label htmlFor="crewSize" className="mb-1.5">
            Crew size
          </Label>
          <Input
            id="crewSize"
            name="crewSize"
            inputMode="numeric"
            className="min-h-11 sm:min-h-9"
            defaultValue={fields.crewSize ?? ''}
            placeholder="4"
          />
        </div>

        <div>
          <Label htmlFor="homesCleaned" className="mb-1.5">
            Homes cleaned here
          </Label>
          <Input
            id="homesCleaned"
            name="homesCleaned"
            inputMode="numeric"
            className="min-h-11 sm:min-h-9"
            defaultValue={fields.homesCleaned ?? ''}
            placeholder="340"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reviews" className="mb-1.5">
          Reviews from customers here
        </Label>
        <Textarea
          id="reviews"
          name="reviews"
          rows={5}
          defaultValue={fields.reviews ?? ''}
          placeholder={
            'One per line:  what they said | first name | area | month (optional)\n' +
            'They got the grout white again. | Maria | Cinco Ranch | 2025-06'
          }
        />
        <p className="mt-1 text-[0.75rem] text-muted-foreground">
          Separated by <code className="font-mono">|</code>, because real reviews are full of commas
          and dashes. A line that doesn&rsquo;t fit the shape is refused with its line number
          &mdash; nothing is saved until it&rsquo;s fixed, so a real quote can&rsquo;t go missing.
        </p>
      </div>

      <SubmitButton pendingLabel="Saving">Save facts</SubmitButton>
    </form>
  )
}
