import { getCity } from '@/server/content/store'
import { cityHref } from '@/server/content/interpolate'
import type { CityContent } from '@/server/content/types'
import { jobPath, partnerPath, recruitingFor } from '@/server/recruiting/config'
import { isBlockedState, stateTier } from '@/server/recruiting/states'

// One line on what the site publishes today, so a saved setting that publishes nothing is never a mystery.
export async function RecruitingStatus({ cityKey, state }: { cityKey: string; state: string }) {
  if (isBlockedState(state)) {
    return <p className="mb-4 text-[0.85rem] text-destructive">Recruiting pages are never built in {state}.</p>
  }
  let c: CityContent | null = null
  try {
    c = await getCity(cityKey)
  } catch {
    // shown as "could not be read" below
  }
  const tier = <span className="mr-1 font-medium text-foreground">State tier: {stateTier(state).replace('_', ' ')}.</span>
  if (!c) return <p className="mb-5 text-[0.85rem] text-muted-foreground">{tier}The site document could not be read.</p>

  const r = recruitingFor(c)
  if (!r) {
    return (
      <p className="mb-5 text-[0.85rem] text-muted-foreground">
        {tier}
        {c.ops?.recruiting?.enabled
          ? 'Turned on, but nothing is published yet: check the pay, the requirements, and that the page text exists.'
          : 'Off. Nothing about recruiting shows on this site.'}
      </p>
    )
  }
  const site = c
  const url = (path: string) => (site.status === 'live' && site.domain ? `https://${site.domain}${path}` : cityHref(site, path))
  return (
    <p className="mb-5 text-[0.85rem] text-muted-foreground">
      {tier}
      Live: opening {r.open ? 'open (in Google Jobs)' : 'closed (contractor list)'}.{' '}
      {!r.soloAllowed && 'The job page is held until a legal review date is set. '}
      {r.jobs && (
        <a href={url(jobPath(r.slug))} target="_blank" rel="noreferrer" className="mr-3 font-medium underline">
          Open the job page
        </a>
      )}
      {r.partner && (
        <a href={url(partnerPath(r.slug))} target="_blank" rel="noreferrer" className="font-medium underline">
          Open the partner page
        </a>
      )}
    </p>
  )
}
