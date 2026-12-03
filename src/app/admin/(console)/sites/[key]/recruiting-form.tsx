'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SubmitButton } from '@/app/admin/_components/submit-button'
import { saveRecruitingAction } from '@/app/admin/(console)/sites/actions'
import type { RecruitingOps } from '@/server/recruiting/config'

type SaveState = { savedAt: number } | null

const field = 'min-h-11 sm:min-h-9'
const select = 'min-h-11 w-full rounded-md border border-input bg-background px-2 text-[0.9rem] sm:min-h-9'

function Row({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label htmlFor={htmlFor} className="mb-1.5">
        {label}
      </Label>
      {children}
      {hint && <p className="mt-1 text-[0.75rem] text-muted-foreground">{hint}</p>}
    </div>
  )
}

// Owner-entered recruiting settings. A refused value redirects back with the error (no false toast).
export function RecruitingForm({ cityKey, value }: { cityKey: string; value: RecruitingOps | undefined }) {
  const [state, formAction] = useActionState<SaveState, FormData>(async (_prev, formData) => {
    await saveRecruitingAction(cityKey, formData)
    return { savedAt: Date.now() }
  }, null)
  const savedAt = useRef<number | null>(null)
  const [payModel, setPayModel] = useState(value?.payModel ?? 'per_job')
  const [opening, setOpening] = useState(value?.openingStatus ?? 'list_only')

  useEffect(() => {
    if (state && state.savedAt !== savedAt.current) {
      savedAt.current = state.savedAt
      toast.success('Recruiting settings saved', { id: 'recruiting-saved' })
    }
  }, [state])

  const v = value
  return (
    <form action={formAction} className="space-y-6">
      <label className="flex items-center gap-2 text-[0.9rem] font-medium">
        <input type="checkbox" name="enabled" defaultChecked={v?.enabled ?? false} className="size-4" />
        Show the recruiting pages and the &ldquo;Become a Cleaning Provider&rdquo; links on this site
      </label>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-[0.85rem] font-semibold">Cleaner pay (shown on every job page)</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Row label="Pay model" htmlFor="payModel">
            <select id="payModel" name="payModel" value={payModel} onChange={(e) => setPayModel(e.target.value as typeof payModel)} className={select}>
              <option value="per_job">Per job ($ range)</option>
              <option value="percent_of_job">Percent of each job</option>
            </select>
          </Row>
          {payModel === 'per_job' ? (
            <>
              <Row label="Low ($ per job)" htmlFor="payPerJobLow">
                <Input id="payPerJobLow" name="payPerJobLow" inputMode="numeric" defaultValue={v?.payPerJobLow ?? ''} className={field} />
              </Row>
              <Row label="High ($ per job)" htmlFor="payPerJobHigh">
                <Input id="payPerJobHigh" name="payPerJobHigh" inputMode="numeric" defaultValue={v?.payPerJobHigh ?? ''} className={field} />
              </Row>
            </>
          ) : (
            <Row label="Percent of each job" htmlFor="payPercent">
              <Input id="payPercent" name="payPercent" inputMode="numeric" defaultValue={v?.payPercent ?? ''} className={field} />
            </Row>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="Jobs available per week (optional)" htmlFor="jobsPerWeek">
            <Input id="jobsPerWeek" name="jobsPerWeek" inputMode="numeric" defaultValue={v?.jobsPerWeek ?? ''} className={field} />
          </Row>
          <Row label="Job types, one per line" htmlFor="jobTypes">
            <Textarea id="jobTypes" name="jobTypes" rows={3} defaultValue={v?.jobTypes.join('\n') ?? 'Standard cleaning\nDeep cleaning\nMove-out cleaning'} />
          </Row>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-[0.85rem] font-semibold">Opening</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row
            label="Status"
            htmlFor="openingStatus"
            hint="Open shows the job pages in Google Jobs until the date below. Contractor list only collects names for later."
          >
            <select id="openingStatus" name="openingStatus" value={opening} onChange={(e) => setOpening(e.target.value as typeof opening)} className={select}>
              <option value="open">Open: now accepting cleaners</option>
              <option value="list_only">Contractor list only</option>
            </select>
          </Row>
          {opening === 'open' && (
            <Row label="Open until" htmlFor="openingValidThrough" hint="After this date the pages switch to the contractor list by themselves.">
              <Input id="openingValidThrough" name="openingValidThrough" type="date" defaultValue={v?.openingValidThrough ?? ''} className={field} />
            </Row>
          )}
        </div>
        <Row label="What cleaners bring or need, one per line" htmlFor="cleanerRequirements" hint="They always bring their own supplies and equipment; that line is on every page already.">
          <Textarea id="cleanerRequirements" name="cleanerRequirements" rows={3} defaultValue={v?.cleanerRequirements.join('\n') ?? 'A smartphone to receive job offers\nReliable transportation'} />
        </Row>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-[0.85rem] font-semibold">Partner businesses</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <Row label="Cleans per week to hand off (optional)" htmlFor="partnerVolumePerWeek">
            <Input id="partnerVolumePerWeek" name="partnerVolumePerWeek" inputMode="numeric" defaultValue={v?.partnerVolumePerWeek ?? ''} className={field} />
          </Row>
          <Row label="Partner rate low ($ per clean, optional)" htmlFor="partnerRateLow">
            <Input id="partnerRateLow" name="partnerRateLow" inputMode="numeric" defaultValue={v?.partnerRateLow ?? ''} className={field} />
          </Row>
          <Row label="Partner rate high (optional)" htmlFor="partnerRateHigh">
            <Input id="partnerRateHigh" name="partnerRateHigh" inputMode="numeric" defaultValue={v?.partnerRateHigh ?? ''} className={field} />
          </Row>
        </div>
        <Row label="What partners need, one per line" htmlFor="partnerRequirements">
          <Textarea
            id="partnerRequirements"
            name="partnerRequirements"
            rows={3}
            defaultValue={v?.partnerRequirements.join('\n') ?? 'General liability insurance\nA registered business\nA crew of at least two cleaners'}
          />
        </Row>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-2 text-[0.85rem] font-semibold">Legal review (set by a person)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="Reviewed by" htmlFor="legalReviewedBy">
            <Input id="legalReviewedBy" name="legalReviewedBy" defaultValue={v?.legalReviewedBy ?? ''} className={field} />
          </Row>
          <Row label="Reviewed on" htmlFor="legalReviewedOn">
            <Input id="legalReviewedOn" name="legalReviewedOn" type="date" defaultValue={v?.legalReviewedOn ?? ''} className={field} />
          </Row>
        </div>
      </fieldset>

      <SubmitButton pendingLabel="Saving">Save recruiting settings</SubmitButton>
    </form>
  )
}
