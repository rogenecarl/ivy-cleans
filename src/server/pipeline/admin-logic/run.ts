import { findDraft, loadDraft, saveDraft, type DraftDoc } from '@/server/content/drafts'
import { readEntry } from '@/server/content/entries'
import { addUsage, costUsd } from '@/server/pipeline/pricing'
import { researchFromClaims, type ResearchClaim } from '@/server/pipeline/claims'
import { SERVICE_LOCAL_SLUGS, isWritableArea, isWrittenSlot, serviceSlots, suburbSlots } from '@/server/content/slots'
import { serviceBySlug } from '@/site/data/services/registry'
import { makeClient, type ModelClient } from '@/server/pipeline/model'
import { readProgress, type ProgressEvent } from '@/server/pipeline/progress'
import { CITY_ITEM, clearStage, pendingResearchItems, pendingVerifyItems, regenerateStage, runStage, type StageId } from '@/server/pipeline/stages'
import { type ActionResult, attempt, errorMessage } from './shared'

// ── Stage execution ──

// what a request spent goes on the draft whether it succeeded or not; a city with no draft (published) has nowhere to keep it
// never throws: a failed record must not hide the stage's own result
export async function recordUsage(key: string, client: ModelClient): Promise<void> {
  try {
    const draft = await findDraft(key)
    if (!draft) return
    draft.usage = addUsage(draft.usage, client.usage.byModel)
    await saveDraft(key, draft)
  } catch (err) {
    console.error(`recordUsage: could not record usage for "${key}":`, err)
  }
}

// one stage per request so a serverless cap, reload or retry is survivable
export async function runStageLogic(
  key: string,
  stage: StageId,
  only?: string
): Promise<ActionResult> {
  const client = makeClient()
  const result = await attempt(() => runStage(client, key, stage, only))
  await recordUsage(key, client)
  return result
}

export type ItemStage = 'research' | 'verify' | 'suburb' | 'service'

export function isItemStage(stage: string): stage is ItemStage {
  return stage === 'research' || stage === 'verify' || stage === 'suburb' || stage === 'service'
}
export type PendingItems = { ok: true; items: { slug: string; name: string }[] } | { ok: false; error: string }

// areas or service pages a per-item stage still owes; the client drives one request each. Services are known from
// creation (the seven are fixed); areas come from research, so there are none before it.
export async function pendingItemsLogic(key: string, stage: ItemStage): Promise<PendingItems> {
  try {
    const draft = await loadDraft(key)
    const owed = (slots: readonly string[]) => !slots.every((slot) => isWrittenSlot(draft.sections[slot]))
    if (stage === 'research') return { ok: true, items: pendingResearchItems(draft) }
    if (stage === 'verify') {
      const names = new Map((draft.researchFull?.suburbs ?? []).map((s) => [s.slug, s.name]))
      const items = pendingVerifyItems(draft).map((slug) => ({
        slug,
        name: slug === CITY_ITEM ? 'City-wide facts' : (names.get(slug) ?? slug),
      }))
      return { ok: true, items }
    }
    if (stage === 'service') {
      const items = SERVICE_LOCAL_SLUGS.filter((slug) => owed(serviceSlots(slug))).map((slug) => ({
        slug,
        name: serviceBySlug(slug)?.name ?? slug,
      }))
      return { ok: true, items }
    }
    const items = (draft.research?.suburbs ?? [])
      .filter(isWritableArea)
      .filter((s) => owed(suburbSlots(s.slug)) || draft.areaSeo?.[s.slug] === undefined)
      .map((s) => ({ slug: s.slug, name: s.name }))
    return { ok: true, items }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

/** Force a stage to run again. Research also clears front/home/deep — see stages/run.ts. */
export async function regenerateLogic(key: string, stage: StageId): Promise<ActionResult> {
  // checking every area in one request breaks the one-call-per-request rule; regenerate research to check again
  if (stage === 'verify') return { ok: false, error: 'the fact check runs again when research is regenerated' }
  // half an hour in one request is killed; the generate screen walks the steps
  if (stage === 'research') return attempt(() => clearStage(key, stage))
  const client = makeClient()
  const result = await attempt(() => regenerateStage(client, key, stage))
  await recordUsage(key, client)
  return result
}

// snapshot for the activity feed: events, done stages, suburb names/zips, subdivision total
export type ProgressSnapshot =
  | {
      ok: true
      events: ProgressEvent[]
      done: string[]
      research: { suburbs: string[]; zips: string[]; subdivisions: number } | null
      /** dollars this draft has spent so far; null for a draft made before costs were kept */
      costUsd: number | null
      /** the areas that get a page, and whether each is written yet */
      areas: { slug: string; name: string; written: boolean }[]
    }
  | { ok: false; error: string }

export async function getProgressLogic(key: string): Promise<ProgressSnapshot> {
  try {
    const [draft, events] = await Promise.all([loadDraft(key), readProgress(key)])
    const research = draft.research
      ? {
          suburbs: draft.research.suburbs.map((s) => s.name),
          zips: draft.research.zips,
          subdivisions: draft.research.suburbs.reduce((n, s) => n + s.subdivisions.length, 0),
        }
      : null
    const areas = (draft.research?.suburbs ?? []).filter(isWritableArea).map((s) => ({
      slug: s.slug,
      name: s.name,
      written:
        suburbSlots(s.slug).every((slot) => isWrittenSlot(draft.sections[slot])) && draft.areaSeo?.[s.slug] !== undefined,
    }))
    return { ok: true, events, done: draft.done, research, costUsd: costUsd(draft.usage), areas }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

/** Draft sidecar -> validated content/<key>.json + _cities.json registration. */

// ── Facts the check could not confirm: left out automatically, and put back by hand ──

export type LeftOutClaim = ResearchClaim & {
  areaName: string | null
  sourceLinks: { title: string; url: string }[]
  /** false once the page that would use it is written; putting it back then would change nothing */
  canPutBack: boolean
}

// a left-out fact can come back only while the pages that read it are still to be written; once the build has made
// the site document, nothing reads the draft's research again
function writtenAlready(draft: DraftDoc, claim: ResearchClaim, built: boolean): boolean {
  if (built) return true
  if (claim.area === null) return draft.done.includes('front')
  return Object.keys(draft.sections ?? {}).some((slot) => slot.startsWith(`suburb.${claim.area}.`))
}

export async function listLeftOutLogic(
  key: string,
): Promise<{ ok: true; claims: LeftOutClaim[] } | { ok: false; error: string }> {
  try {
    const draft = await loadDraft(key)
    const built = (await readEntry('city', key)) !== null
    const names = new Map((draft.researchFull?.suburbs ?? []).map((s) => [s.slug, s.name]))
    const sources = new Map((draft.sources ?? []).map((s) => [s.id, s]))
    const claims = (draft.claims ?? [])
      .filter((c) => c.status === 'unconfirmed')
      .map((c) => ({
        ...c,
        areaName: c.area === null ? null : (names.get(c.area) ?? c.area),
        sourceLinks: c.sources.flatMap((id) => {
          const s = sources.get(id)
          return s ? [{ title: s.title, url: s.url }] : []
        }),
        canPutBack: !writtenAlready(draft, c, built),
      }))
    return { ok: true, claims }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// the operator knows this fact is right: it goes back into what the writers see
export async function putBackClaimLogic(key: string, claimId: string): Promise<ActionResult> {
  try {
    const draft = await loadDraft(key)
    const claim = draft.claims?.find((c) => c.id === claimId)
    if (!claim) return { ok: false, error: 'that fact is no longer in this draft — reload the page' }
    if (claim.status !== 'unconfirmed') return { ok: false, error: 'that fact is not left out' }
    if (writtenAlready(draft, claim, (await readEntry('city', key)) !== null)) {
      return { ok: false, error: 'its page is already written — regenerate the area pages on Review to use it' }
    }
    claim.status = 'kept'
    if (draft.researchFull) draft.research = researchFromClaims(draft.researchFull, draft.claims!)
    await saveDraft(key, draft)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}
