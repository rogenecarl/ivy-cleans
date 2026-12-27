// Contextual body links for one city. Nav, header booking, and footer chrome are excluded.
import type { CityContent } from '@/server/content/types'
import { cityHref, cityKeyOf } from '@/server/content/interpolate'
import { isMinneapolis, shortAreaName } from './clone-city'
import { sitePaths } from './routes'
import { siteData } from './site'
import { aboutReady } from './about'
import { areasData } from './areas'
import { AREAS_HUB_PATH, areasHubReady, areasWeServeData } from './areas-we-serve'
import { cityGuide } from './cleaning-tips'
import { packagesData } from './packages'
import { servicesData } from './services'
import { suburbData } from './suburb'
import { SERVICE_SLUGS, serviceBySlug } from './services/registry'
import { moveOutData } from './move-out'
import { areaRecruitLine, contactRecruitLine, homeRecruitBand, jobPageData, partnerPageData, recruitingFor } from './recruiting'
import { jobPath, partnerPath } from '@/server/recruiting/config'
import { csServiceLinks } from './cleaning-services'
import { aboutData } from './about'

export const MONEY_PATHS = [
  '/cleaning-services',
  '/book-now',
  '/services/standard-cleaning',
  '/services/deep-cleaning',
  '/services/move-in-move-out-cleaning',
  '/services/apartment-cleaning',
  '/services/airbnb-cleaning',
  '/services/post-construction-cleaning',
  '/services/pre-listing-cleaning',
] as const

export type ContextualEdge = { from: string; to: string; anchor: string }

export type ContextualGraph = {
  city: string
  pages: string[]
  moneyPages: string[]
  edges: ContextualEdge[]
  inbound: Record<string, { contextualInbound: number; linkedFrom: string[]; anchors: string[] }>
  clickDepth: Record<string, number>
  orphanMoneyPages: string[]
  deepMoneyPages: string[]
  anchorReuse: { anchor: string; count: number }[]
}

const OWN_HOST = /(^|\.)ivycleans\.com$/i

function tenantPath(c: CityContent, href: string): string | null {
  if (/^(tel:|mailto:|#)/i.test(href)) return null
  if (/^https?:\/\//i.test(href)) {
    try {
      const host = new URL(href).hostname
      if (OWN_HOST.test(host)) return null
    } catch {
      return null
    }
    return null
  }
  const prefix = c.status === 'live' ? '' : `/${cityKeyOf(c)}`
  let path = href.split(/[?#]/)[0]
  if (prefix && (path === prefix || path.startsWith(`${prefix}/`))) path = path.slice(prefix.length) || '/'
  return path.replace(/\/+$/, '') || '/'
}

export function contextualLinkGraph(c: CityContent): ContextualGraph {
  const pages = sitePaths(c).filter((p) => p !== '/home')
  const served = new Set(pages)
  const edges: ContextualEdge[] = []
  const seen = new Set<string>()

  const add = (from: string, href: string, anchor: string) => {
    const to = tenantPath(c, href)
    if (!to || !served.has(from) || !served.has(to) || to === from) return
    const key = `${from} -> ${to} :: ${anchor}`
    if (seen.has(key)) return
    seen.add(key)
    edges.push({ from, to, anchor })
  }

  const { site, innerSite } = siteData(c)
  const book = site.bookingUrl
  const bookAnchor = 'Set an appointment'

  // front page body
  if (c.hasSuburbPages) for (const a of areasData(c).areas) add('/', a.href, a.name)
  for (const p of packagesData(c).packages) add('/', p.href, p.title)
  add('/', cityHref(c, '/cleaning-services'), 'Compare house cleaning packages')
  add('/', book, bookAnchor)
  const front = servicesData(c)
  for (const l of [...front.heroLinks, ...front.serviceIntroLinks]) add('/', l.href, l.anchor)
  const recruit = homeRecruitBand(c)
  if (recruit) add('/', recruit.link.href, recruit.link.label)

  // packages hub
  for (const l of csServiceLinks(c)) add('/cleaning-services', l.href, l.label)
  add('/cleaning-services', innerSite.bookUrl, bookAnchor)

  // booking + contact + faq + about + blog
  add('/faq', cityHref(c, '/contact'), 'Contact Us')
  if (c.city === 'Austin' || c.city === 'Alexandria' || c.city === 'Bowie') {
    add('/faq', cityHref(c, '/cleaning-services'), `${c.city} house cleaning packages`)
    add('/faq', cityHref(c, '/areas-we-serve'), `${c.city} neighborhoods we serve`)
    add('/faq', cityHref(c, '/book-now'), `request a free ${c.city} cleaning quote`)
    if (c.city === 'Austin') {
      add('/book-now', cityHref(c, '/faq'), 'Read the Austin house cleaning FAQ')
      add('/book-now', cityHref(c, '/contact'), 'Call or message Ivy Cleans Austin')
    }
  }
  if (aboutReady(c.ops)) {
    const about = aboutData(c)
    add('/about', about.contact.contactHref, 'Contact Us')
    add('/about', about.contact.bookHref, 'Book Now')
    if (c.city === 'Bowie') {
      add('/about', cityHref(c, '/areas-we-serve'), 'Bowie neighborhoods we serve')
      add('/about', cityHref(c, '/faq'), 'Bowie house cleaning FAQ')
      add('/about', cityHref(c, '/blog'), 'Bowie cleaning blog')
    }
  }
  add('/blog', cityHref(c, '/cleaning-services'), 'house cleaning services')
  add('/blog', cityHref(c, '/book-now'), 'book a visit')
  if (c.city === 'Bowie') {
    add('/blog', cityHref(c, '/about'), 'about Ivy Cleans in Bowie')
    add('/blog', cityHref(c, '/areas-we-serve'), 'Bowie neighborhoods we serve')
    add('/blog', cityHref(c, '/faq'), 'Bowie house cleaning FAQ')
  }
  const guide = cityGuide(c)
  if (guide) {
    add('/blog', cityHref(c, guide.path), guide.h1)
    for (const item of guide.links) add(guide.path, item.href, item.label)
    if (areasHubReady(c)) add(AREAS_HUB_PATH, cityHref(c, guide.path), guide.h1)
  }
  if (areasHubReady(c)) {
    const hub = areasWeServeData(c)
    for (const area of hub.areas) add(AREAS_HUB_PATH, area.href, area.name)
    add(AREAS_HUB_PATH, hub.servicesHref, 'cleaning services')
    add(AREAS_HUB_PATH, hub.bookHref, 'book now')
    if (c.city === 'Bowie') {
      add(AREAS_HUB_PATH, cityHref(c, '/about'), 'about Ivy Cleans in Bowie')
      add(AREAS_HUB_PATH, cityHref(c, '/faq'), 'Bowie house cleaning FAQ')
      add(AREAS_HUB_PATH, cityHref(c, '/blog'), 'Bowie cleaning blog')
    }
  }
  const contactRecruit = contactRecruitLine(c)
  if (contactRecruit) add('/contact', contactRecruit.link.href, contactRecruit.link.label)

  // service pages
  for (const slug of SERVICE_SLUGS) {
    const page = `/services/${slug}`
    add(page, book, bookAnchor)
    const entry = serviceBySlug(slug)
    if (c.hasSuburbPages) {
      for (const a of areasData(c).areas) {
        const label =
          !isMinneapolis(c) && entry
            ? `${entry.searchName} in ${shortAreaName(a.name)}`
            : a.name
        add(page, a.href, label)
      }
    }
    if (entry?.kind === 'template') {
      for (const l of entry.content(c).whatIs.localLinks ?? []) add(page, l.href, l.anchor)
    }
    if (entry?.kind === 'bespoke') {
      for (const l of moveOutData(c).whyMoveOut.row1.localLinks ?? []) add(page, l.href, l.anchor)
    }
  }

  // area pages
  if (c.hasSuburbPages) {
    for (const suburb of c.research.suburbs) {
      const page = `/${suburb.slug}`
      const data = suburbData(c, suburb)
      add(page, book, data.hero.ctaLabel)
      for (const l of [...data.hero.links, ...data.houseCleaning.links, ...data.benefits.links]) {
        add(page, l.href, l.anchor)
      }
      for (const l of data.nearby.links) add(page, l.href, l.label)
      for (const l of data.otherServices.links) add(page, l.href, l.label)
      add(page, book, data.closing.ctaLabel)
      const line = areaRecruitLine(c, suburb)
      if (line) add(page, line.link.href, line.link.label)
    }
  }

  const recruiting = recruitingFor(c)
  if (recruiting) {
    if (recruiting.jobs) {
      const page = jobPath(recruiting.slug)
      const main = jobPageData(c, recruiting)
      for (const l of [...main.related, ...main.sections.flatMap((s) => s.links ?? [])]) add(page, l.href, l.label)
      for (const areaPage of recruiting.areaPages) {
        const path = jobPath(areaPage.slug)
        const data = jobPageData(c, recruiting, areaPage)
        for (const l of [...data.related, ...data.sections.flatMap((s) => s.links ?? [])]) add(path, l.href, l.label)
      }
    }
    if (recruiting.partner) {
      const page = partnerPath(recruiting.slug)
      for (const l of partnerPageData(c, recruiting).related) add(page, l.href, l.label)
    }
  }

  const inbound: ContextualGraph['inbound'] = {}
  for (const page of pages) inbound[page] = { contextualInbound: 0, linkedFrom: [], anchors: [] }
  const fromSets = new Map<string, Set<string>>(pages.map((p) => [p, new Set()]))
  for (const edge of edges) {
    fromSets.get(edge.to)?.add(edge.from)
    inbound[edge.to]?.anchors.push(edge.anchor)
  }
  for (const page of pages) {
    const linkedFrom = [...(fromSets.get(page) ?? [])].sort()
    inbound[page] = {
      contextualInbound: linkedFrom.length,
      linkedFrom,
      anchors: inbound[page].anchors,
    }
  }

  // Click depth uses body links plus the header booking URL and primary nav targets,
  // because a visitor can reach those in one click from the homepage chrome.
  const crawl = new Map<string, Set<string>>(pages.map((p) => [p, new Set()]))
  for (const edge of edges) crawl.get(edge.from)?.add(edge.to)
  const chrome = [
    ...site.nav.map((l) => l.href),
    ...site.serviceNav.map((l) => l.href),
    site.bookingUrl,
    innerSite.bookUrl,
    cityHref(c, '/blog'),
    cityHref(c, '/contact'),
    cityHref(c, '/faq'),
    cityHref(c, '/privacy-policy'),
  ]
  for (const href of chrome) {
    const to = tenantPath(c, href)
    if (to && served.has(to) && to !== '/') crawl.get('/')?.add(to)
  }
  const clickDepth: Record<string, number> = { '/': 0 }
  const queue = ['/']
  while (queue.length) {
    const cur = queue.shift()!
    const depth = clickDepth[cur]
    for (const next of crawl.get(cur) ?? []) {
      if (clickDepth[next] !== undefined) continue
      clickDepth[next] = depth + 1
      queue.push(next)
    }
  }
  for (const page of pages) if (clickDepth[page] === undefined) clickDepth[page] = 99

  const moneyPages = MONEY_PATHS.filter((p) => served.has(p))
  const orphanMoneyPages = moneyPages.filter((p) => (inbound[p]?.contextualInbound ?? 0) < 3)
  const deepMoneyPages = moneyPages.filter((p) => (clickDepth[p] ?? 99) > 3)

  const counts = new Map<string, number>()
  for (const edge of edges) counts.set(edge.anchor, (counts.get(edge.anchor) ?? 0) + 1)
  const anchorReuse = [...counts.entries()]
    .filter(([, n]) => n > 3)
    .map(([anchor, count]) => ({ anchor, count }))
    .sort((a, b) => b.count - a.count)

  return {
    city: cityKeyOf(c),
    pages,
    moneyPages: [...moneyPages],
    edges,
    inbound,
    clickDepth,
    orphanMoneyPages,
    deepMoneyPages,
    anchorReuse,
  }
}
