// src/server/recruiting/email.ts
// The operator notification for a new application, as a pure function; every submitted value is escaped.
import type { LeadEmail } from '@/server/leads/email'
import type { ApplicationInput } from './types'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// a submitted value must never start a new line in a subject or the plaintext body
function oneLine(value: string): string {
  return value.replace(/\r\n|\r|\n/g, ' ')
}

const GREEN = '#37745F'
const BADGE = {
  provider: { label: 'New Cleaning Provider Application', fg: '#1E5A45', bg: '#EEF7F4', border: '#BFE0D3' },
  partner: { label: 'New Partner Business Request', fg: '#7A4A00', bg: '#FFF6E5', border: '#F2D9A6' },
} as const

function submittedLabel(at: Date): string {
  return at.toLocaleString('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
}

export function buildApplicationEmail(args: {
  cityName: string
  /** "Edina, MN" for a job page, the metro for the partner page. */
  place: string
  application: ApplicationInput
  dashboardUrl: string | null
  submittedAt?: Date
}): LeadEmail {
  const { application: app, dashboardUrl } = args
  const site = `Ivy Cleans ${args.cityName}`
  const partner = app.kind === 'partner'
  const kind = partner ? 'New partner business request' : 'New cleaning provider application'
  const who = partner ? (app.payload['Business name'] ?? app.name) : app.name
  const safeWho = who ? oneLine(who) : null
  const subject = `[${site}] ${kind}${safeWho ? ` — ${safeWho}` : ''}`
  const when = submittedLabel(args.submittedAt ?? new Date())
  const badge = BADGE[app.kind]
  const details = Object.entries(app.payload).filter(([, v]) => v.trim() !== '')

  const text = [
    site,
    '',
    `${kind} from the ${site} website (${oneLine(args.place)}).`,
    `Submitted ${when}`,
    `Page: ${app.pagePath}`,
    '',
    ...details.map(([label, value]) => `${label}: ${oneLine(value)}`),
    ...(app.utm ? ['', ...Object.entries(app.utm).map(([k, v]) => `${k}: ${oneLine(v)}`)] : []),
    '',
    dashboardUrl ? `Open in dashboard: ${dashboardUrl}` : 'Open the dashboard to see this application.',
    'Reply to this email to answer the applicant directly.',
  ].join('\n')

  const label = (s: string) =>
    `<div style="font-size:11px;color:#6b7680;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;margin-bottom:3px">${escapeHtml(s)}</div>`
  const rows = details
    .map(
      ([l, v]) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eef0f2">${label(l)}<div style="font-size:14px;font-weight:600;color:#1b1f23;word-break:break-word">${escapeHtml(v)}</div></td></tr>`,
    )
    .join('')

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f2f4f3;font-family:'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#1b1f23">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4f3;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:${GREEN};padding:28px 32px;text-align:center">
<h1 style="margin:0;font-size:22px;color:#ffffff">${escapeHtml(site)}</h1>
<p style="margin:6px 0 0;font-size:13px;color:#d6ebe3">${escapeHtml(kind)} for ${escapeHtml(args.place)}.</p>
</td></tr>
<tr><td style="background:${badge.bg};border-bottom:1px solid ${badge.border};padding:12px 32px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="font-size:13px;font-weight:700;color:${badge.fg}">&#9679; ${badge.label}</td>
<td align="right" style="font-size:12px;color:${badge.fg}">${escapeHtml(when)}</td>
</tr></table></td></tr>
<tr><td style="padding:24px 32px 0"><h2 style="margin:0 0 12px;font-size:20px;color:#1b1f23">${escapeHtml(who ?? 'No name given')}</h2>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:28px 32px" align="center">${
    dashboardUrl
      ? `<a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;background:#BF360C;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:12px 28px;border-radius:8px">Open in dashboard &rarr;</a>`
      : '<p style="margin:0;color:#6b7680;font-size:13px">Open the dashboard to see this application.</p>'
  }</td></tr>
<tr><td style="background:#f7f9f8;border-top:1px solid #e6e9eb;padding:16px 32px;text-align:center;font-size:11px;color:#6b7680;line-height:1.5">
Reply to this email to answer the applicant directly.<br>Sent from the page ${escapeHtml(app.pagePath)} on the ${escapeHtml(site)} website.
</td></tr>
</table></td></tr></table></body></html>`

  return { subject, html, text }
}
