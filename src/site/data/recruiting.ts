// src/site/data/recruiting.ts
// Copy and page data for the two recruiting pages each site has: one job page for solo cleaners and one partner page
// for cleaning businesses, both named after the site's own city. Cleaners are independent contractors: every string
// here passes src/server/recruiting/wording.ts (pinned by a test).
import type { CityContent, Suburb } from '@/server/content/types'
import { cityHref } from '@/server/content/interpolate'
import { jobPath, partnerPath, payLine, recruitingFor, type AreaJobPage, type Recruiting } from '@/server/recruiting/config'
import { applicationFields, fieldLimits, type FieldLimits } from '@/server/recruiting/schema'
import type { ApplicationKind } from '@/server/recruiting/types'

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
  return { lead: `Looking for cleaning work in ${area.name}?`, link: { label: PROVIDER_LINK_LABEL, href: cityHref(c, jobPath(page ? page.slug : r.slug)) } }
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

// an area page links to its neighbours first, then to the other areas, PeakTransport's "nearby" block
function nearbyPages(r: Recruiting, page: AreaJobPage): AreaJobPage[] {
  const others = r.areaPages.filter((p) => p.slug !== page.slug)
  const neighbours = new Set(page.area.neighbors ?? [])
  return [...others.filter((p) => neighbours.has(p.area.slug)), ...others.filter((p) => !neighbours.has(p.area.slug))].slice(0, NEARBY_LINKS)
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
        heading: 'Where the jobs are',
        paragraphs: [
          `Jobs on this page are in ${name}${subs.length > 0 ? `, including ${subs.length > 1 ? `${subs.slice(0, -1).join(', ')} and ${subs.at(-1)}` : subs[0]}` : ''}.`,
        ],
        links: [
          ...nearbyPages(r, page).map((p) => ({ label: `Cleaning jobs in ${p.area.name}`, href: cityHref(c, jobPath(p.slug)) })),
          { label: `All cleaning jobs in the ${c.city} area`, href: cityHref(c, jobPath(r.slug)) },
        ],
      }
    : {
        heading: 'Where the jobs are',
        paragraphs: [r.areaPages.length > 0 ? `Jobs are in ${c.city} and nearby. Pick your area to see its page:` : `Jobs are in ${c.city} and nearby.`],
        links: r.areaPages.map((p) => ({ label: p.area.name, href: cityHref(c, jobPath(p.slug)) })),
      }

  const sections: ListSection[] = [
    {
      heading: 'What you earn',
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

  const faqs: Faq[] = [
    {
      q: 'How does working with Ivy Cleans work?',
      a: 'You work as an independent contractor. Ivy Cleans offers you cleaning jobs, and you decide which ones to take.',
    },
    { q: 'How am I paid?', a: `You earn ${pay} you complete.` },
    { q: 'Do I need my own supplies?', a: 'Yes. You bring your own supplies and equipment to every job.' },
    { q: 'Can I work for other companies too?', a: 'Yes. You are free to work for other companies and to keep your own clients.' },
    { q: 'What happens after I apply?', a: `We review your details and contact you by phone or email about jobs in ${name}.` },
  ]

  return {
    meta: {
      title: `House Cleaning Jobs in ${place} | Ivy Cleans`,
      description: `Independent contractor house cleaning jobs in ${place}. Earn ${pay}, choose your jobs and set your own availability.`.slice(0, 160),
    },
    h1: `House Cleaning Jobs in ${place} for Independent Contractors`,
    opening: `Ivy Cleans works with independent contractors who clean homes in ${name}${page ? ` and across the ${c.city} area` : ' and nearby'}. ${statusLine(r)}`,
    sections,
    local: page ? page.local : (r.jobs?.local ?? ''),
    faqs,
    open: r.open,
    related: r.partner ? [{ label: 'Run a cleaning business? See subcontract work', href: cityHref(c, partnerPath(r.slug)) }] : [],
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

/** JobPosting markup, only while the opening is live; null otherwise (spec: never on a list-only or partner page). */
export function jobPostingJsonLd(c: CityContent, r: Recruiting, pageUrl: string | null, page?: AreaJobPage): Record<string, unknown> | null {
  const s = r.settings
  if (!r.jobs || !r.open || !s.openingValidThrough || !s.openingPostedOn) return null
  const pay = payLine(s)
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
      address: { '@type': 'PostalAddress', addressLocality: page ? page.area.name : c.city, addressRegion: c.state, addressCountry: 'US' },
    },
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
export function recruitFormFields(kind: ApplicationKind): RecruitFormField[] {
  return applicationFields(kind).map((f) => {
    const { rule } = f
    const type: RecruitFormField['type'] =
      rule.kind === 'choice' ? 'select' : rule.kind === 'email' ? 'email' : rule.kind === 'count' ? 'number' : f.name === 'phone' ? 'tel' : 'text'
    return {
      name: f.name,
      label: f.label,
      required: f.required,
      type,
      ...(rule.kind === 'choice' ? { options: [...rule.options] } : {}),
      ...(f.placeholder ? { placeholder: f.placeholder } : {}),
      ...(f.autoComplete ? { autoComplete: f.autoComplete } : {}),
      limits: fieldLimits(f),
      half: !(rule.kind === 'text' && rule.max > 200) && rule.kind !== 'choice',
    }
  })
}

export const RECRUIT_FORM_COPY = {
  provider: { submit: 'Send my application', done: 'Thanks, your application is in. We will contact you by phone or email about jobs in your area.' },
  partner: { submit: 'Send partner request', done: 'Thanks, your request is in. We will call you to talk through areas, volume and rates.' },
  error: 'Something went wrong and your details were not sent. Please try again in a few minutes, or call us at',
  rateLimited: 'Too many submissions from this connection. Please wait a few minutes and try again.',
  closed: 'Applications for this page are closed right now. Please check back soon.',
} as const
