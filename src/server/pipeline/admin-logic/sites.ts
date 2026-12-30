import { purgeEntry, readEntry, writeEntry } from '@/server/content/entries'
import { findDraft, listDrafts, saveDraft } from '@/server/content/drafts'
import { KEY_PATTERN, getCity, readCityDoc, revalidateCity, writeCityDoc } from '@/server/content/store'
import { checkQuality } from '@/server/content/quality'
import { readProgress } from '@/server/pipeline/progress'
import { costUsd } from '@/server/pipeline/pricing'
import { siteStage, type StageView } from './stage'
import { pendingAddress, realAddress } from '@/server/content/interpolate'
import { phoneDigitsFrom, phoneFields } from '@/server/pipeline/facts'
import { ABOUT_STORY_SLOT } from '@/server/pipeline/about'
import type { MarketOps } from '@/server/pipeline/schemas'
import { STAGE_IDS } from '@/server/pipeline/stages'
import { type ActionResult, type CityRow, attempt, editCity, errorMessage } from './shared'
import { buildOps, formatOpsFields, type OpsFields } from './create'
import { parseRecruitingOps } from '@/server/recruiting/config'

// ── Ops editing ──

// stored ops as form text; the sidecar wins when both exist
export async function readOpsLogic(
  key: string,
): Promise<{ ok: true; fields: OpsFields } | { ok: false; error: string }> {
  try {
    const draft = await findDraft(key)
    if (draft) return { ok: true, fields: formatOpsFields(draft.facts.ops) }

    const doc = await readCityDoc(key)
    if (doc) return { ok: true, fields: formatOpsFields(doc.ops) }

    return { ok: false, error: `no draft or published document found for "${key}"` }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// write edited facts wherever the city lives (sidecar, document, or both). Changes what the NEXT generation is given.
export async function updateOpsLogic(key: string, fields: OpsFields): Promise<ActionResult> {
  try {
    // Parse before touching anything, so a malformed review line leaves the
    // stored facts exactly as they were rather than half-replacing them.
    const built = buildOps(fields)
    if (!built.ok) return { ok: false, error: built.error }

    // photos and recruiting settings survive a save: the facts form has neither and buildOps replaces the whole block
    const keepPhotos = (previous: MarketOps | undefined): MarketOps | undefined => {
      const photos = previous?.photos
      const recruiting = previous?.recruiting
      const serviceAreaBusiness = previous?.serviceAreaBusiness
      const cityMap = previous?.cityMap
      if (!photos?.length && !recruiting && !serviceAreaBusiness && cityMap === undefined) return built.ops
      return {
        ...(built.ops ?? {}),
        ...(photos?.length ? { photos } : {}),
        ...(recruiting ? { recruiting } : {}),
        ...(serviceAreaBusiness ? { serviceAreaBusiness: true } : {}),
        ...(cityMap !== undefined ? { cityMap } : {}),
      }
    }

    return await editCity(key, (current) => ({ ops: keepPhotos(current.ops), sections: current.sections }))
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ── Delete ──

type DomainsIndex = { default: string; hosts: Record<string, string> }

// a site that is not live: its document, draft and progress log go, and it leaves both indexes. Leads, applications and
// photos stay, since they are the business's records, not the site.
export async function deleteSiteLogic(key: string): Promise<ActionResult> {
  return attempt(async () => {
    if (!KEY_PATTERN.test(key)) throw new Error(`"${key}" is not a site`)
    const doc = (await readEntry('city', key)) as { status?: string; city?: string } | null
    if (doc?.status === 'live') throw new Error(`${doc.city ?? key} is live. A live site can't be deleted.`)
    const cities = ((await readEntry('index', 'cities')) ?? []) as string[]
    const draft = await readEntry('draft', key)
    if (doc === null && draft === null && !cities.includes(key)) throw new Error(`there is no site "${key}"`)

    await purgeEntry('draft', key)
    await purgeEntry('progress', key)
    await purgeEntry('city', key)
    if (cities.includes(key)) await writeEntry('index', 'cities', cities.filter((k) => k !== key))
    const domains = (await readEntry('index', 'domains')) as DomainsIndex | null
    if (domains && Object.values(domains.hosts).includes(key)) {
      const hosts = Object.fromEntries(Object.entries(domains.hosts).filter(([, city]) => city !== key))
      await writeEntry('index', 'domains', { ...domains, hosts })
    }
    revalidateCity(key)
  })
}

// ── Dashboard listing ──

async function readCityKeys(): Promise<string[]> {
  try {
    return ((await readEntry('index', 'cities')) ?? []) as string[]
  } catch {
    return []
  }
}

// Every city in one list. _cities.json holds finalized cities, listDrafts() holds sidecars; a finalized-not-published
// city is in both (the document wins for status). Sidecars first, documents on top; an unloadable document with no sidecar is 'error'.
export async function listCities(): Promise<CityRow[]> {
  const rows = new Map<string, CityRow>()

  for (const draft of await listDrafts()) {
    rows.set(draft.key, {
      key: draft.key,
      city: draft.city,
      status: draft.done.length < STAGE_IDS.length ? 'generating' : 'draft-unfinalized',
      hasDraft: true,
      doneCount: draft.done.length,
    })
  }

  const keys = await readCityKeys()
  const docs = await Promise.allSettled(keys.map((key) => getCity(key)))
  keys.forEach((key, i) => {
    const draftRow = rows.get(key)
    const loaded = docs[i]
    if (loaded.status === 'fulfilled') {
      const doc = loaded.value
      rows.set(key, {
        key,
        city: doc.city,
        status: doc.status,
        hasDraft: draftRow !== undefined,
        ...(draftRow?.doneCount !== undefined ? { doneCount: draftRow.doneCount } : {}),
      })
    } else if (!draftRow) {
      rows.set(key, { key, city: key, status: 'error', hasDraft: false, error: errorMessage(loaded.reason) })
    }
  })

  return [...rows.values()].sort((a, b) => a.city.localeCompare(b.city))
}


// ---- About page: market facts, photos and the story ------------------------------------------------------------

export type MarketSnapshot =
  | {
      ok: true
      city: string
      state: string
      stateName: string
      status: 'draft' | 'live'
      /** Display format, as the form shows it. */
      phone: string
      /** '' when there is none yet (the finalize placeholder counts as none). */
      address: string
      ops: MarketOps | undefined
      story: string[] | undefined
      areaNames: string[]
    }
  | { ok: false; error: string }

/** Everything the Settings screen shows about one city's About Us page, from the draft when there is one, else the published document. */
export async function readMarketLogic(key: string): Promise<MarketSnapshot> {
  try {
    const draft = await findDraft(key)
    if (draft) {
      const story = draft.sections[ABOUT_STORY_SLOT]
      return {
        ok: true,
        city: draft.facts.city,
        state: draft.facts.state,
        stateName: draft.facts.stateName,
        status: 'draft',
        phone: draft.facts.phoneDisplay,
        address: draft.facts.address ?? '',
        ops: draft.facts.ops,
        story: Array.isArray(story) ? story : undefined,
        areaNames: draft.research?.suburbs.map((s) => s.name) ?? [],
      }
    }
    const doc = await readCityDoc(key)
    if (doc) {
      const story = doc.sections[ABOUT_STORY_SLOT]
      return {
        ok: true,
        city: doc.city,
        state: doc.state,
        stateName: doc.state,
        status: 'live',
        phone: doc.phoneDisplay,
        address: realAddress(doc.address) ?? '',
        ops: doc.ops,
        story: Array.isArray(story) ? story : undefined,
        areaNames: doc.research.suburbs.map((s) => s.name),
      }
    }
    return { ok: false, error: `no draft or published document found for "${key}"` }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ---- Phone and address -------------------------------------------------------------------------------------------

/**
 * Phone and street address wherever the city lives (sidecar, document, or both). Every phone format is derived here,
 * as at creation. A live city cannot lose its address; a draft without one goes back to the finalize placeholder.
 */
export async function updateContactLogic(key: string, input: { phone: string; address: string }): Promise<ActionResult> {
  try {
    const digits = phoneDigitsFrom(input.phone)
    if (digits === null) return { ok: false, error: 'the phone number must be 10 digits, like (612) 555-0142' }
    const phone = phoneFields(digits)
    const address = input.address.trim()

    const draft = await findDraft(key)
    const doc = await readCityDoc(key)
    if (!draft && !doc) return { ok: false, error: `no draft or published document found for "${key}"` }
    const sab = Boolean(draft?.facts.serviceAreaBusiness || draft?.facts.ops?.serviceAreaBusiness || doc?.ops?.serviceAreaBusiness)
    if (address === '' && doc?.status === 'live' && !sab) {
      return { ok: false, error: 'a live city needs a street address; it is printed on the contact page' }
    }

    if (draft) {
      const facts = { ...draft.facts, ...phone }
      if (address) facts.address = address
      else delete facts.address
      draft.facts = facts
      await saveDraft(key, draft)
    }
    if (doc) {
      Object.assign(doc, phone)
      // the contact page's own variant survives a save that leaves the address as it was
      if (address !== realAddress(doc.address)) {
        if (address) {
          doc.address = address
          doc.contactAddress = address
        } else {
          doc.address = sab ? `${doc.city}, ${doc.state}` : pendingAddress(doc.city)
          delete doc.contactAddress
        }
      }
      await writeCityDoc(key, doc)
    }
    revalidateCity(key)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}

// ---- Stage per city, for the Dashboard and Sites -----------------------------------------------------------------

export type SiteSummary = CityRow &
  StageView & { totalStages: number; costUsd: number | null; hasAddress: boolean }

/** listCities, plus each city's stage, next step, cost so far and what it is waiting on. */
export async function listSiteSummaries(): Promise<SiteSummary[]> {
  const rows = await listCities()
  return Promise.all(
    rows.map(async (row) => {
      const draft = row.hasDraft ? await findDraft(row.key).catch(() => null) : null
      const doc = row.status === 'error' ? null : await readCityDoc(row.key)
      const events = draft ? await readProgress(row.key) : []
      const sab = Boolean(
        draft?.facts.serviceAreaBusiness || draft?.facts.ops?.serviceAreaBusiness || doc?.ops?.serviceAreaBusiness,
      )
      const hasAddress = sab || Boolean(draft ? draft.facts.address : realAddress(doc?.address))
      const blockingQuality = doc ? checkQuality(doc).filter((f) => f.blocking).length : 0
      const view = siteStage({ row, lastEventKind: events.at(-1)?.kind ?? null, hasAddress, blockingQuality })
      return { ...row, ...view, totalStages: STAGE_IDS.length, costUsd: costUsd(draft?.usage), hasAddress }
    }),
  )
}

// ---- Recruiting settings ---------------------------------------------------------------------------------------

/** Replaces ops.recruiting after validating it; the rest of ops is untouched. */
export async function updateRecruitingLogic(key: string, value: unknown): Promise<ActionResult> {
  try {
    const parsed = parseRecruitingOps(value)
    if (!parsed.ok) return { ok: false, error: parsed.error }
    return await editCity(key, (current) => ({
      ops: { ...(current.ops ?? {}), recruiting: parsed.value },
      sections: current.sections,
    }))
  } catch (err) {
    return { ok: false, error: errorMessage(err) }
  }
}
