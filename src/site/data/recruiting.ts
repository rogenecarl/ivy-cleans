// src/site/data/recruiting.ts
// Copy and page data for the two recruiting pages each site has: one job page for solo cleaners and one partner page
// for cleaning businesses, both named after the site's own city. Cleaners are independent contractors: every string
// here passes src/server/recruiting/wording.ts (pinned by a test).
import type { CityContent, Suburb } from '@/server/content/types'
import { cityHref, realAddress } from '@/server/content/interpolate'
import { jobPath, partnerPath, payLine, recruitingFor, type AreaJobPage, type Recruiting, type RecruitingOps } from '@/server/recruiting/config'
import { applicationFields, fieldLimits, type FieldLimits } from '@/server/recruiting/schema'
import type { ApplicationKind } from '@/server/recruiting/types'
import { fitTitle, isMinneapolis, shortAreaName } from './clone-city'
import { postalAddress } from './structured-data'

export const PROVIDER_LINK_LABEL = 'Become a Cleaning Provider'

export type Faq = { q: string; a: string }
export type ListSection = { heading: string; paragraphs: string[]; items?: string[]; links?: { label: string; href: string }[] }
type Link = { label: string; href: string }

/** Where "Become a Cleaning Provider" leads: the job page, else the partner page; null while neither publishes. */
export function providerHref(c: CityContent): string | null {
  const r = recruitingFor(c)
  if (!r) return null
  return cityHref(c, r.jobs ? jobPath(r.slug) : partnerPath(r.slug))
}

/** The menu and footer link, or null while the site has no recruiting pages. */
export function providerLink(c: CityContent): Link | null {
  const href = providerHref(c)
  return href ? { label: PROVIDER_LINK_LABEL, href } : null
}

/** The line at the bottom of an area page; it points to that area's own job page, else the site's. */
export function areaRecruitLine(c: CityContent, area: Pick<Suburb, 'name' | 'slug'>): { lead: string; link: Link } | null {
  const r = recruitingFor(c)
  if (!r?.jobs) return null
  const page = r.areaPages.find((p) => p.area.slug === area.slug)
  // a descriptive anchor per area; 38 identical "Become a Cleaning Provider" anchors give Google one narrow signal
  const label = page ? `See cleaning jobs in ${area.name}` : PROVIDER_LINK_LABEL
  return { lead: `Looking for cleaning work in ${area.name}?`, link: { label, href: cityHref(c, jobPath(page ? page.slug : r.slug)) } }
}

/** One line under the contact form: people looking for work often try Contact first. */
export function contactRecruitLine(c: CityContent): { lead: string; link: Link } | null {
  const link = providerLink(c)
  return link ? { lead: 'Looking for cleaning work?', link } : null
}

/** The slim band at the bottom of the front page, below every customer section. Only with a live job page. */
export function homeRecruitBand(c: CityContent): { heading: string; text: string; link: Link } | null {
  const r = recruitingFor(c)
  if (!r?.jobs) return null
  return {
    heading: 'Clean homes on your own schedule.',
    text: `Ivy Cleans works with independent contractors in ${c.city}. Choose the jobs you want and get paid per job.`,
    link: { label: PROVIDER_LINK_LABEL, href: cityHref(c, jobPath(r.slug)) },
  }
}

/** Every recruiting path a site serves, relative to the city root. */
export function recruitingPaths(c: CityContent): string[] {
  const r = recruitingFor(c)
  if (!r) return []
  return [
    ...(r.jobs ? [jobPath(r.slug)] : []),
    ...r.areaPages.map((p) => jobPath(p.slug)),
    ...(r.partner ? [partnerPath(r.slug)] : []),
  ]
}

const TITLE_MAX = 60

// Minneapolis keeps pay in the title when it fits. Other cities drop the pay range so the title stays short.
function jobTitle(place: string, s: Recruiting['settings'], clone: boolean): string {
  const shortPlace = clone ? place : place.replace(/^(.*?),\s*/, (_, name: string) => `${shortAreaName(name)}, `)
  const base = `House Cleaning Jobs in ${shortPlace}`
  if (!clone) return fitTitle(base.length <= TITLE_MAX ? base : `Cleaning Jobs in ${shortPlace}`)
  const pay = s.payModel === 'per_job' ? `$${s.payPerJobLow}-$${s.payPerJobHigh} per Job` : `${s.payPercent}% of Each Job`
  const withPay = `${base}: ${pay}`
  return withPay.length <= TITLE_MAX ? withPay : `${base} | Ivy Cleans`
}

const statusLine = (r: Recruiting) => (r.open ? 'Now accepting cleaners.' : 'Join our contractor list.')

export type JobPageData = {
  meta: { title: string; description: string }
  h1: string
  opening: string
  sections: ListSection[]
  local: string
  faqs: Faq[]
  open: boolean
  related: Link[]
  formHeading: string
}

const NEARBY_LINKS = 6

// anchors vary by page and position so no exact anchor repeats sitewide more than a few times
const NEARBY_ANCHORS = [
  (n: string) => `Cleaning jobs in ${n}`,
  (n: string) => `House cleaning jobs in ${n}`,
  (n: string) => `${n} cleaning jobs`,
  (n: string) => `Clean homes in ${n}`,
  (n: string) => `Contractor cleaning work in ${n}`,
  (n: string) => `Jobs near ${n}`,
  (n: string) => `Cleaning work in ${n}`,
  (n: string) => `Open cleaning jobs in ${n}`,
]
const nearbyAnchor = (name: string, i: number) => NEARBY_ANCHORS[i % NEARBY_ANCHORS.length](name)
const HUB_ANCHORS = [
  (city: string) => `All cleaning jobs in the ${city} area`,
  (city: string) => `Every ${city} area cleaning job`,
  (city: string) => `${city} house cleaning jobs`,
  (city: string) => `Cleaning work across ${city}`,
  (city: string) => `Back to ${city} cleaning jobs`,
  (city: string) => `See all ${city} jobs`,
  (city: string) => `More cleaning jobs around ${city}`,
  (city: string) => `Independent cleaning work in ${city}`,
]
const hubAnchor = (city: string, i: number) => HUB_ANCHORS[i % HUB_ANCHORS.length](city)

// an area page links to its neighbours first, then to the other areas, PeakTransport's "nearby" block
// neighbours first, then the areas after this one in the list (wrapping), so every page links to a different set
function nearbyPages(r: Recruiting, page: AreaJobPage): AreaJobPage[] {
  const i = r.areaPages.findIndex((p) => p.slug === page.slug)
  const rotated = [...r.areaPages.slice(i + 1), ...r.areaPages.slice(0, Math.max(0, i))]
  const neighbours = new Set(page.area.neighbors ?? [])
  return [...rotated.filter((p) => neighbours.has(p.area.slug)), ...rotated.filter((p) => !neighbours.has(p.area.slug))].slice(0, NEARBY_LINKS)
}

/** The site's main job page, or one area's job page when `page` is given. Same pay, form and wording on both. */
export function jobPageData(c: CityContent, r: Recruiting, page?: AreaJobPage): JobPageData {
  const s = r.settings
  const name = page ? page.area.name : c.city
  const place = `${name}, ${c.state}`
  const pay = payLine(s)

  const subs = page ? page.area.subdivisions.slice(0, 5) : []
  const where: ListSection = page
    ? {
        heading: `Where are the cleaning jobs in ${name}?`,
        paragraphs: [
          `Jobs on this page are in ${name}${subs.length > 0 ? `, including ${subs.length > 1 ? `${subs.slice(0, -1).join(', ')} and ${subs.at(-1)}` : subs[0]}` : ''}.`,
        ],
        links: [
          ...nearbyPages(r, page).map((p, i) => ({
            label: nearbyAnchor(isMinneapolis(c) ? p.area.name : shortAreaName(p.area.name), i + 2 * r.areaPages.indexOf(page)),
            href: cityHref(c, jobPath(p.slug)),
          })),
          { label: hubAnchor(c.city, r.areaPages.indexOf(page)), href: cityHref(c, jobPath(r.slug)) },
        ],
      }
    : {
        heading: `Where are the cleaning jobs in the ${c.city} area?`,
        paragraphs: [r.areaPages.length > 0 ? `Jobs are in ${c.city} and nearby. Pick your area to see its page:` : `Jobs are in ${c.city} and nearby.`],
        links: r.areaPages.map((p) => ({ label: p.area.name, href: cityHref(c, jobPath(p.slug)) })),
      }

  const sections: ListSection[] = [
    {
      heading: `How much do cleaning jobs in ${name} pay?`,
      paragraphs: [
        s.payModel === 'per_job'
          ? `You earn ${pay} you complete. Pay is set per job, so you know what a job pays before you accept it.`
          : `You earn ${pay} you complete, set before you accept it.`,
      ],
    },
    {
      heading: 'How it works',
      paragraphs: [
        'You choose which jobs to accept and set your own availability. Take as many or as few jobs as you like.',
        ...(s.jobsPerWeek ? [`Around ${s.jobsPerWeek} cleaning jobs a week come in across the ${c.city} area.`] : []),
        'You are free to work for other companies and keep your own clients.',
      ],
      items: s.jobTypes,
    },
    {
      heading: 'What you bring',
      paragraphs: ['You bring your own supplies and equipment, and get yourself to each home.'],
      items: s.cleanerRequirements,
    },
    {
      heading: 'Our standards',
      paragraphs: [
        'We set clear standards for the finished result: every room tidy, surfaces wiped, kitchens and bathrooms clean, floors done. How you get there is up to you.',
      ],
    },
    where,
  ]

  const nearbyNames = page ? nearbyPages(r, page).map((p) => p.area.name) : []
  // area pages answer from their own data: a Q&A copied word for word onto every page reads as a duplicate to Google
  const faqs: Faq[] = page
    ? [
        {
          q: `How does house cleaning work in ${name} with Ivy Cleans?`,
          a: `You work as an independent contractor. Ivy Cleans offers you cleaning jobs in ${name}, and you decide which ones to take.`,
        },
        ...(subs.length > 0
          ? [{ q: `Which parts of ${name} have cleaning jobs?`, a: `Jobs come in from homes across ${name}, including ${subs.length > 1 ? `${subs.slice(0, -1).join(', ')} and ${subs.at(-1)}` : subs[0]}.` }]
          : []),
        ...(nearbyNames.length > 0
          ? [{ q: `Are there cleaning jobs near ${name}?`, a: `Yes. There are also jobs in ${nearbyNames.slice(0, 3).join(', ')} and other parts of the ${c.city} area, and you can take jobs in more than one.` }]
          : []),
        { q: `What happens after I apply for jobs in ${name}?`, a: `We review your details and contact you by phone or email about jobs in ${name}.` },
      ]
    : [
        {
          q: 'How does working with Ivy Cleans work?',
          a: 'You work as an independent contractor. Ivy Cleans offers you cleaning jobs, and you decide which ones to take.',
        },
        { q: 'How am I paid?', a: `You earn ${pay} you complete.` },
        { q: 'Do I need my own supplies?', a: 'Yes. You bring your own supplies and equipment to every job.' },
        { q: 'Can I work for other companies too?', a: 'Yes. You are free to work for other companies and to keep your own clients.' },
        { q: 'What happens after I apply?', a: `We review your details and contact you by phone or email about jobs near you.` },
      ]

  return {
    meta: {
      title: jobTitle(place, s, isMinneapolis(c)),
      description: `Independent contractor house cleaning jobs in ${place}. Earn ${pay}, choose your jobs and set your own availability.`.slice(0, 160),
    },
    h1: `House Cleaning Jobs in ${place} for Independent Contractors`,
    // the direct answer first: who, where, the pay and the deal, inside the first 40 words
    opening: `Ivy Cleans works with independent contractors who clean homes in ${name}${page ? ` and across the ${c.city} area` : ' and nearby'}. Earn ${pay}, choose the jobs you want and set your own availability. ${statusLine(r)}`,
    sections,
    local: page ? page.local : (r.jobs?.local ?? ''),
    faqs,
    open: r.open,
    related: r.partner
      ? [{
          label: isMinneapolis(c)
            ? 'Run a cleaning business? See subcontract work'
            : `${c.city} subcontract work from ${shortAreaName(name)}`,
          href: cityHref(c, partnerPath(r.slug)),
        }]
      : [],
    formHeading: r.open ? `Apply for cleaning jobs in ${name}` : `Join our contractor list for ${name}`,
  }
}

export type PartnerPageData = {
  meta: { title: string; description: string }
  h1: string
  opening: string
  sections: ListSection[]
  local: string
  faqs: Faq[]
  related: Link[]
}

export function partnerPageData(c: CityContent, r: Recruiting): PartnerPageData {
  const s = r.settings
  const place = `${c.city}, ${c.state}`
  const rate =
    s.partnerRateLow !== undefined && s.partnerRateHigh !== undefined
      ? `Partners earn $${s.partnerRateLow} to $${s.partnerRateHigh} per clean, agreed before any work starts.`
      : 'Partners are paid per completed clean, at a rate agreed before any work starts.'

  return {
    meta: {
      title: `Cleaning Subcontract Work in ${place} | Ivy Cleans`,
      description: `Residential cleaning subcontract work in the ${c.city} area for cleaning companies and crews with room for more jobs.`,
    },
    h1: `Residential Cleaning Subcontract Work in ${place}`,
    opening: `For cleaning companies and crews in the ${c.city} area with room for more residential work. Ivy Cleans hands off home cleaning jobs to independent partner businesses.`,
    sections: [
      {
        heading: 'Work available to hand off',
        paragraphs: [
          s.partnerVolumePerWeek
            ? `Around ${s.partnerVolumePerWeek} cleans a week are available to hand off to partner businesses.`
            : 'Home cleaning jobs are available to hand off to partner businesses every week.',
        ],
        items: s.jobTypes,
      },
      { heading: 'How partners are paid', paragraphs: [rate, 'Your business handles its own taxes and pays its own crew.'] },
      { heading: 'What we require', paragraphs: ['To partner with Ivy Cleans, your business needs:'], items: s.partnerRequirements },
      {
        heading: 'Coverage area',
        paragraphs: [`We hand off jobs across the ${c.city} area, including ${c.research.suburbs.map((a) => a.name).join(', ')}.`],
      },
      {
        heading: 'How onboarding works',
        paragraphs: [],
        items: [
          'Send the partner request below.',
          'We call you to talk through the areas you cover, your volume and the rate per clean.',
          'You send proof of insurance and your business registration.',
          'We start handing off jobs in your areas.',
        ],
      },
    ],
    local: r.partner?.local ?? '',
    faqs: [
      { q: 'Who is this for?', a: 'Registered cleaning businesses and crews that want more residential work in the area.' },
      { q: 'Do I have to take every job?', a: 'No. You accept the jobs that fit your crew and your calendar.' },
      { q: 'Can I keep my own clients?', a: 'Yes. Your business stays yours, with your own clients and other partners.' },
    ],
    related: r.jobs ? [{ label: `Solo cleaner? See cleaning jobs in ${c.city}`, href: cityHref(c, jobPath(r.slug)) }] : [],
  }
}

const US_ZIP = /^\d{5}(?:-\d{4})?$/

/** Operator ZIPs win; research ZIPs are the fallback, matching finalizeDraft and the publish checklist. */
function configuredZips(c: CityContent): string[] {
  const raw = c.ops?.zips?.length ? c.ops.zips : c.research.zips
  return raw.filter((z) => US_ZIP.test(z))
}

/** Per-job dollar range from ops.recruiting. Percentage pay has no MonetaryAmount, so baseSalary is omitted. */
function jobBaseSalary(s: RecruitingOps): Record<string, unknown> | undefined {
  if (s.payModel !== 'per_job' || s.payPerJobLow === undefined || s.payPerJobHigh === undefined) return undefined
  return {
    '@type': 'MonetaryAmount',
    currency: 'USD',
    value: {
      '@type': 'QuantitativeValue',
      minValue: s.payPerJobLow,
      maxValue: s.payPerJobHigh,
      unitText: 'JOB', // matches the per-job amounts on the page; a time unit would invent a different rate
    },
  }
}

function jobPostalAddress(c: CityContent, page?: AreaJobPage): Record<string, unknown> {
  const address: Record<string, unknown> = {
    '@type': 'PostalAddress',
    addressLocality: page ? page.area.name : c.city,
    addressRegion: c.state,
    addressCountry: 'US',
  }
  // Area pages name the suburb; the office street and the city's ZIP are not that suburb's location.
  if (page) return address
  const street = realAddress(c.address)
  if (street) {
    const parsed = postalAddress(c, street)
    if (typeof parsed.streetAddress === 'string' && parsed.streetAddress.trim() !== '') {
      address.streetAddress = parsed.streetAddress
    }
    if (typeof parsed.postalCode === 'string' && US_ZIP.test(parsed.postalCode)) {
      address.postalCode = parsed.postalCode
    }
  }
  if (address.postalCode === undefined) {
    const zip = configuredZips(c)[0]
    if (zip) address.postalCode = zip
  }
  return address
}

/** JobPosting markup, only while the opening is live; null otherwise (spec: never on a list-only or partner page). */
export function jobPostingJsonLd(c: CityContent, r: Recruiting, pageUrl: string | null, page?: AreaJobPage): Record<string, unknown> | null {
  const s = r.settings
  if (!r.jobs || !r.open || !s.openingValidThrough || !s.openingPostedOn) return null
  const pay = payLine(s)
  const salary = jobBaseSalary(s)
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: 'House Cleaner (Independent Contractor)',
    description: `<p>Independent contractor house cleaning jobs in ${page ? page.area.name : c.city}, ${c.state}. You earn ${pay} you complete, choose which jobs to accept and set your own availability. You bring your own supplies and equipment and are free to work for other companies.</p>`,
    datePosted: s.openingPostedOn,
    validThrough: `${s.openingValidThrough}T23:59:59`,
    employmentType: 'CONTRACTOR',
    directApply: true,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Ivy Cleans',
      ...(c.domain ? { sameAs: `https://${c.domain}` } : {}),
    },
    jobLocation: {
      '@type': 'Place',
      address: jobPostalAddress(c, page),
    },
    ...(salary ? { baseSalary: salary } : {}),
    ...(pageUrl ? { url: pageUrl } : {}),
  }
}

export { recruitingFor }

// ---- forms --------------------------------------------------------------------------------------------------------

export type RecruitFormField = {
  name: string
  label: string
  required: boolean
  type: 'text' | 'email' | 'tel' | 'number' | 'select'
  options?: string[]
  placeholder?: string
  autoComplete?: string
  limits: FieldLimits
  /** Short fields share a row from md up. */
  half: boolean
}

/** The form's fields as plain data, so the client component never imports the server's zod schema. */
export function recruitFormFields(kind: ApplicationKind, c?: CityContent): RecruitFormField[] {
  return applicationFields(kind).map((f) => {
    const { rule } = f
    const type: RecruitFormField['type'] =
      rule.kind === 'choice' ? 'select' : rule.kind === 'email' ? 'email' : rule.kind === 'count' ? 'number' : f.name === 'phone' ? 'tel' : 'text'
    const placeholder =
      f.name === 'serviceArea' && c && !isMinneapolis(c)
        ? serviceAreaPlaceholder(c)
        : f.placeholder
    return {
      name: f.name,
      label: f.label,
      required: f.required,
      type,
      ...(rule.kind === 'choice' ? { options: [...rule.options] } : {}),
      ...(placeholder ? { placeholder } : {}),
      ...(f.autoComplete ? { autoComplete: f.autoComplete } : {}),
      limits: fieldLimits(f),
      half: !(rule.kind === 'text' && rule.max > 200) && rule.kind !== 'choice',
    }
  })
}

function serviceAreaPlaceholder(c: CityContent): string {
  const areas = c.research.suburbs.slice(0, 2).map((s) => shortAreaName(s.name))
  const zip = c.research.zips[0] ?? c.ops?.zips?.[0]
  const example = [...areas, zip].filter(Boolean).join(', ')
  return example ? `e.g. ${example}` : `e.g. ${c.city}`
}

export const RECRUIT_FORM_COPY = {
  provider: { submit: 'Send my application', done: 'Thanks, your application is in. We will contact you by phone or email about jobs in your area.' },
  partner: { submit: 'Send partner request', done: 'Thanks, your request is in. We will call you to talk through areas, volume and rates.' },
  error: 'Something went wrong and your details were not sent. Please try again in a few minutes, or call us at',
  rateLimited: 'Too many submissions from this connection. Please wait a few minutes and try again.',
  closed: 'Applications for this page are closed right now. Please check back soon.',
} as const
