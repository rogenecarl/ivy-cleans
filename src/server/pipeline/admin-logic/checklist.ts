// "Before it can go live": every check publish makes, shown before the button rather than after it fails.
import { ADMIN_BASE } from '@/server/auth/admin-routes'
import { isServiceAreaBusiness, realAddress } from '@/server/content/interpolate'
import type { CityContent, MarketOps } from '@/server/content/types'
import { contextualLinkGraph } from '@/site/data/contextual-links'

export type CheckItem = {
  id: 'phone' | 'address' | 'zips' | 'facts' | 'duplication' | 'quality' | 'inbox' | 'about' | 'about-placeholders' | 'inbound'
  state: 'ok' | 'fail' | 'todo'
  required: boolean
  label: string
  detail: string
  action?: { label: string; href: string }
}

// Wizard and Settings hints. Distinctive ones (Maria, 340) are enough to warn;
// crew size 4 or serving-since 2024 alone is too common to flag by itself.
const ABOUT_PLACEHOLDERS = {
  crewLead: 'maria',
  servingSince: '2024',
  crewSize: 4,
  homesCleaned: 340,
} as const

export function aboutPlaceholderFields(ops: MarketOps | undefined): string[] {
  if (!ops) return []
  const found: string[] = []
  if (ops.crewLead?.trim().toLowerCase() === ABOUT_PLACEHOLDERS.crewLead) found.push('crew lead Maria')
  if (ops.servingSince?.trim() === ABOUT_PLACEHOLDERS.servingSince) found.push('serving since 2024')
  if (ops.crewSize === ABOUT_PLACEHOLDERS.crewSize) found.push('crew size 4')
  if (ops.homesCleaned === ABOUT_PLACEHOLDERS.homesCleaned) found.push('340 homes cleaned')
  const distinctive = found.some((f) => f === 'crew lead Maria' || f === '340 homes cleaned')
  return distinctive || found.length >= 2 ? found : []
}

function inboundWarning(doc: CityContent): CheckItem | null {
  if (!doc.research?.suburbs) return null
  try {
    const weak = contextualLinkGraph(doc).orphanMoneyPages
    if (weak.length === 0) {
      return { id: 'inbound', state: 'ok', required: false, label: 'Money pages have contextual inbound links', detail: 'each money page has at least 3 body links' }
    }
    return {
      id: 'inbound',
      state: 'todo',
      required: false,
      label: 'Money pages need more contextual links',
      detail: `${weak.join(', ')} ${weak.length === 1 ? 'has' : 'have'} fewer than 3 contextual inbound links`,
    }
  } catch {
    return { id: 'inbound', state: 'todo', required: false, label: 'Contextual inbound links', detail: 'could not be checked' }
  }
}

export function publishChecklist(input: {
  key: string
  doc: CityContent
  /** facts the fact check has not run on yet */
  unchecked: number
  /** null = the check could not run (a live city would not load) */
  duplicationFindings: number | null
  invisibleChars: number
  blockingQuality: number
  aboutMissing: readonly string[]
}): { items: CheckItem[]; canPublish: boolean } {
  const settings = `${ADMIN_BASE}/sites/${input.key}`
  const address = realAddress(input.doc.address)
  const sab = isServiceAreaBusiness(input.doc.ops)
  const zips = input.doc.ops?.zips?.length ? input.doc.ops.zips : (input.doc.research?.zips ?? [])
  const dupes = input.duplicationFindings
  const items: CheckItem[] = [
    { id: 'phone', state: input.doc.phone ? 'ok' : 'fail', required: true, label: 'Phone', detail: input.doc.phoneDisplay, action: input.doc.phone ? undefined : { label: 'Add', href: settings } },
    sab
      ? { id: 'address', state: 'ok', required: true, label: 'Service-area business', detail: 'no street address; maps stay hidden' }
      : address
        ? { id: 'address', state: 'ok', required: true, label: 'Street address', detail: address }
        : { id: 'address', state: 'fail', required: true, label: 'Street address', detail: 'printed on the contact page', action: { label: 'Add', href: settings } },
    zips.length > 0
      ? { id: 'zips', state: 'ok', required: false, label: 'ZIP codes', detail: `${zips.length} listed` }
      : {
          id: 'zips',
          state: 'todo',
          required: false,
          label: 'ZIP codes you serve',
          detail: 'none entered — Census ZIPs within 40 miles are suggested in Settings',
          action: { label: 'Add', href: `${settings}#facts` },
        },
    input.unchecked === 0
      ? { id: 'facts', state: 'ok', required: true, label: 'Research facts', detail: 'every fact checked; unconfirmed ones left out' }
      : {
          id: 'facts',
          state: 'fail',
          required: true,
          label: `${input.unchecked} ${input.unchecked === 1 ? 'fact' : 'facts'} not checked yet`,
          detail: 'the fact check has to finish first',
          action: { label: 'Continue', href: `${ADMIN_BASE}/generate/${input.key}` },
        },
    dupes === null
      ? { id: 'duplication', state: 'todo', required: true, label: 'Copy not repeated from other cities', detail: 'could not be checked — a live city would not load' }
      : dupes + input.invisibleChars === 0
        ? { id: 'duplication', state: 'ok', required: true, label: 'No copy repeated from other cities', detail: 'checked against every live city' }
        : {
            id: 'duplication',
            state: 'fail',
            required: true,
            label: 'Copy repeated from another city',
            detail: [dupes && `${dupes} passages`, input.invisibleChars && `${input.invisibleChars} invisible characters`].filter(Boolean).join(' · '),
          },
    input.blockingQuality === 0
      ? { id: 'quality', state: 'ok', required: true, label: 'Quality checks', detail: 'no banned phrases, real places used' }
      : { id: 'quality', state: 'fail', required: true, label: `${input.blockingQuality} quality problems`, detail: 'listed below' },
    input.aboutMissing.length === 0
      ? { id: 'about', state: 'ok', required: false, label: 'About Us page', detail: 'on' }
      : { id: 'about', state: 'todo', required: false, label: 'About Us page', detail: `optional · needs ${input.aboutMissing.join(' and ')}`, action: { label: 'Set up', href: `${settings}#about` } },
  ]
  const placeholders = aboutPlaceholderFields(input.doc.ops)
  if (placeholders.length > 0) {
    items.push({
      id: 'about-placeholders',
      state: 'todo',
      required: false,
      label: 'About Us facts look like form placeholders',
      detail: placeholders.join(', '),
      action: { label: 'Set up', href: `${settings}#about` },
    })
  }
  const inbound = inboundWarning(input.doc)
  if (inbound) items.push(inbound)
  return { items, canPublish: items.every((i) => !i.required || i.state === 'ok') }
}
