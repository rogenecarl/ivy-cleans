'use server'
// The only framework surface on the capture path; the logic is in src/server/leads/submit.ts. The city comes from the
// Host header here — `renderedCityKey` is untrusted and consulted only on an unmapped host. Draft vs live is
// answered by the city document's status through the isDraftCity port, never by the request.
import { headers } from 'next/headers'
import { loadRouting } from '@/server/content/resolve-rewrite'
import { getCity } from '@/server/content/store'
import { clientIp } from '@/server/leads/client-ip'
import { IP_HASH_SALT, LEADS_DASHBOARD_ORIGIN } from '@/server/leads/env'
import { sendLeadEmail } from '@/server/leads/mailer'
import {
  countRecentByIpHash,
  createLead,
  markLeadEmail,
} from '@/server/leads/store'
import { submitLead, type SubmitPorts, type SubmitResult } from '@/server/leads/submit'
import type { FormType } from '@/server/leads/types'
import { ADMIN_BASE } from '@/server/auth/admin-routes'
import { countRecentApplicationsByIpHash, createApplication, markApplicationEmail } from '@/server/recruiting/store'
import { submitApplication, type ApplicationResult } from '@/server/recruiting/submit'
import type { ApplicationKind } from '@/server/recruiting/types'

export async function submitLeadAction(
  formType: FormType,
  renderedCityKey: string,
  form: FormData,
): Promise<SubmitResult> {
  const list = await headers()
  const host = list.get('host') ?? ''
  // the proxy's own tables (Global Config over _domains.json), so a domain added without a redeploy counts as mapped
  const { domains } = await loadRouting()

  // LEADS_DASHBOARD_ORIGIN is the only source for the email's dashboard link; unset = no link, never a Host-derived one
  const dashboardOrigin = LEADS_DASHBOARD_ORIGIN

  const ports: SubmitPorts = {
    countRecentByIpHash,
    createLead,
    markLeadEmail,
    sendEmail: sendLeadEmail,
    async cityNameFor(cityKey) {
      try {
        return (await getCity(cityKey)).city
      } catch {
        return cityKey
      }
    },
    // the draft/live lookup is injected here, the one module allowed to do I/O. Fails OPEN: unresolvable = real.
    async isDraftCity(cityKey) {
      try {
        return (await getCity(cityKey)).status !== 'live'
      } catch (cause) {
        console.error(
          `submitLeadAction: could not resolve city "${cityKey}" to classify this lead; treating it as a REAL submission so it stays visible and gets emailed.`,
          cause,
        )
        return false
      }
    },
    dashboardUrlFor: (id) => (dashboardOrigin ? `${dashboardOrigin}${ADMIN_BASE}/leads/${id}` : null),
  }

  try {
    return await submitLead(
      {
        form,
        formType,
        host,
        renderedCityKey,
        clientIp: clientIp(list),
        // null = no salt configured: no ipHash, no rate limit, lead still captured. No fallback string on purpose.
        ipSalt: IP_HASH_SALT,
        domains,
      },
      ports,
    )
  } catch (cause) {
    // backstop for the genuinely unexpected; submit.ts already handles storage and email failures itself
    console.error('submitLeadAction: submitLead threw', cause)
    return { ok: false, error: 'storage' }
  }
}

// Recruiting forms: same plumbing as leads (Host-derived city, salted IP rate limit), logic in src/server/recruiting/submit.ts
export async function submitApplicationAction(
  kind: ApplicationKind,
  renderedCityKey: string,
  pageSlug: string,
  form: FormData,
): Promise<ApplicationResult> {
  if (kind !== 'provider' && kind !== 'partner') return { ok: false, error: 'closed' }
  const list = await headers()
  const { domains } = await loadRouting()
  const dashboardOrigin = LEADS_DASHBOARD_ORIGIN
  try {
    return await submitApplication(
      {
        form,
        kind,
        pageSlug: String(pageSlug).slice(0, 100),
        host: list.get('host') ?? '',
        renderedCityKey,
        clientIp: clientIp(list),
        ipSalt: IP_HASH_SALT,
        domains,
      },
      {
        countRecentByIpHash: countRecentApplicationsByIpHash,
        createApplication,
        markApplicationEmail,
        getCity,
        sendEmail: sendLeadEmail,
        dashboardUrlFor: (id) => (dashboardOrigin ? `${dashboardOrigin}${ADMIN_BASE}/applications/${id}` : null),
      },
    )
  } catch (cause) {
    console.error('submitApplicationAction: submitApplication threw', cause)
    return { ok: false, error: 'storage' }
  }
}
