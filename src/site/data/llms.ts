import type { CityContent } from '@/server/content/types'
import { cityHref, cityKeyOf, realAddress } from '@/server/content/interpolate'
import { aboutReady } from '@/server/pipeline/about'
import { jobPath, partnerPath, recruitingFor } from '@/server/recruiting/config'
import { absoluteHref, cityOrigin } from './seo'
import { allServices, type ServiceEntry } from './services/registry'
import { moveOutData } from './move-out'
import { residentialCopy } from './residential'
import { areasHubReady, AREAS_HUB_PATH } from './areas-we-serve'
import { cityGuide, CLEANING_TIPS_PATH } from './cleaning-tips'

/** Newest posts listed in llms.txt; the rest stay on /blog. */
export const LLMS_POST_LIMIT = 10

export type LlmsPost = { slug: string; title: string }

/** Plain-text brief for AI crawlers. Prices stay quote-based: this business does not publish a rate card. */
export function llmsTxt(c: CityContent, posts: LlmsPost[] = []): string {
  const origin = cityOrigin(c)
  const href = (path: string) => (origin ? absoluteHref(c, cityHref(c, path)) : cityHref(c, path))
  const street = realAddress(c.contactAddress ?? c.address)
  const areaNote = serviceAreaNote(c)

  const lines = [
    `# Ivy Cleans ${c.city}`,
    '',
    `> ${summary(c)}`,
    '',
    '## Business details',
    `- Website: ${href('/')}`,
    `- Book a free quote: ${href('/book-now')}`,
    `- Phone: ${c.phoneDisplay}`,
  ]
  if (street) lines.push(`- Address: ${street}`)
  else if (c.address && !/ — address pending$/.test(c.address) && !/\d/.test(c.address)) {
    lines.push(`- Address: ${c.address}`)
  }
  lines.push(`- Service area: ${areaNote}`)

  lines.push('', '## Core pages')
  for (const page of corePages(c)) {
    lines.push(`- [${page.label}](${href(page.path)}): ${page.detail}`)
  }
  if (origin) lines.push(`- [Sitemap](${origin}/sitemap.xml): Machine-readable list of this city's pages.`)

  lines.push('', '## Services')
  for (const service of allServices()) {
    lines.push(`- [${service.name}](${href(`/services/${service.slug}`)}): ${serviceBlurb(c, service)}`)
  }

  if (c.hasSuburbPages && c.research.suburbs.length > 0) {
    lines.push('', '## Service areas')
    if (areasHubReady(c)) {
      lines.push(`- [Areas we serve](${href(AREAS_HUB_PATH)}): Neighborhoods Ivy Cleans covers around ${c.city}.`)
    }
    for (const suburb of c.research.suburbs) {
      lines.push(`- [${suburb.name}](${href(`/${suburb.slug}`)})`)
    }
  }

  const recent = posts.slice(0, LLMS_POST_LIMIT)
  if (recent.length > 0) {
    lines.push('', '## Recent posts')
    for (const post of recent) {
      lines.push(`- [${plainLabel(post.title)}](${href(`/blog/${post.slug}`)})`)
    }
  }

  const recruiting = recruitingFor(c)
  if (recruiting) {
    lines.push('', '## Cleaning jobs')
    if (recruiting.jobs) lines.push(`- [House cleaning jobs in ${c.city}](${href(jobPath(recruiting.slug))})`)
    if (recruiting.partner) lines.push(`- [Cleaning subcontract work](${href(partnerPath(recruiting.slug))})`)
  }

  return `${lines.join('\n')}\n`
}

function summary(c: CityContent): string {
  const visits =
    'Ivy Cleans books standard, deep, move-out, apartment, Airbnb, post-construction, and pre-listing visits. Every job is quoted for the home; the site does not publish a fixed price list.'
  if (cityKeyOf(c) === 'orlando') {
    return `Residential house cleaning in Orlando and surrounding Central Florida suburbs. ${visits}`
  }
  if (cityKeyOf(c) === 'minneapolis') {
    return `House cleaning in ${c.city}, ${c.state} and surrounding suburbs. ${visits}`
  }
  return `Residential house cleaning in ${c.city}, ${c.state} and surrounding suburbs. ${visits}`
}

function serviceAreaNote(c: CityContent): string {
  const names = c.hasSuburbPages ? c.research.suburbs.map((s) => s.name) : []
  if (names.length === 0) return `Ivy Cleans serves homes in ${c.city}, ${c.state}.`
  return `Ivy Cleans serves homes in ${c.city}, ${c.state} and nearby areas including ${joinNames(names)}.`
}

function joinNames(names: string[]): string {
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`
}

function corePages(c: CityContent): { path: string; label: string; detail: string }[] {
  const pages = [
    { path: '/', label: 'Home', detail: `House cleaning overview for ${c.city}.` },
    { path: '/cleaning-services', label: 'Cleaning services', detail: 'Packages and what each visit covers.' },
    { path: '/blog', label: 'Blog', detail: `House cleaning tips for ${c.city} homes.` },
    { path: '/faq', label: 'FAQ', detail: `Answers about booking, quotes, and what a house cleaning visit covers in ${c.city}.` },
    { path: '/contact', label: 'Contact', detail: `Phone and contact form for Ivy Cleans ${c.city}.` },
    { path: '/book-now', label: 'Book now', detail: 'Request a free quote and a cleaning time.' },
  ]
  if (areasHubReady(c)) {
    pages.splice(2, 0, {
      path: AREAS_HUB_PATH,
      label: 'Areas we serve',
      detail: `Neighborhoods around ${c.city} with their own area pages.`,
    })
  }
  const guide = cityGuide(c)
  if (guide) {
    pages.splice(areasHubReady(c) ? 3 : 2, 0, {
      path: CLEANING_TIPS_PATH,
      label: 'Cleaning tips',
      detail: guide.meta.description,
    })
  }
  if (aboutReady(c.ops)) {
    pages.push({ path: '/about', label: 'About', detail: `Who Ivy Cleans is in ${c.city}.` })
  }
  return pages
}

function serviceBlurb(c: CityContent, entry: ServiceEntry): string {
  const raw = entry.kind === 'bespoke' ? moveOutData(c).moveOutMeta.description : entry.content(c).meta.description
  return residentialCopy(c, raw)
}

function plainLabel(title: string): string {
  return title.replace(/[\[\]]/g, '')
}
