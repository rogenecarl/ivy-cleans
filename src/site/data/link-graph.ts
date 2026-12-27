import type { CityContent } from '@/server/content/types'
import { cityKeyOf } from '@/server/content/interpolate'
import { sitePaths } from './routes'
import { siteData } from './site'
import { aboutReady } from './about'
import { areasData } from './areas'
import { AREAS_HUB_PATH, areasHubReady, areasWeServeData } from './areas-we-serve'
import { cityGuide } from './cleaning-tips'
import { packagesData } from './packages'
import { servicesData } from './services'
import { suburbData } from './suburb'
import { breadcrumbs, type BreadcrumbTarget } from './breadcrumbs'
import { SERVICE_SLUGS, serviceBySlug } from './services/registry'
import { moveOutData } from './move-out'
import { areaRecruitLine, contactRecruitLine, homeRecruitBand, jobPageData, partnerPageData, recruitingFor } from './recruiting'
import { jobPath, partnerPath } from '@/server/recruiting/config'

// The internal link graph of one city, built from the same data the pages render. Used by check-links.
export type LinkGraph = {
  pages: string[]
  /** page -> the pages it links to (tenant-relative paths, self-links removed) */
  edges: Map<string, Set<string>>
  /** page -> breadcrumb depth (0 = none) */
  crumbs: Map<string, number>
  problems: string[]
}

const OWN_HOST = /(^|\.)ivycleans\.com$/i

export function linkGraph(c: CityContent): LinkGraph {
  const pages = sitePaths(c)
  const served = new Set(pages)
  const prefix = c.status === 'live' ? '' : `/${cityKeyOf(c)}`
  const edges = new Map<string, Set<string>>(pages.map((p) => [p, new Set<string>()]))
  const crumbs = new Map<string, number>(pages.map((p) => [p, 0]))
  const problems: string[] = []

  // an href as the tenant-relative path it points at, or null for an external/tel/mailto link
  const toPath = (from: string, href: string): string | null => {
    if (/^(tel:|mailto:|#)/i.test(href)) return null
    if (/^https?:\/\//i.test(href)) {
      const host = new URL(href).hostname
      if (OWN_HOST.test(host)) problems.push(`${from}: link leaves the tenant -> ${href}`)
      return null
    }
    if (href.startsWith('//')) {
      problems.push(`${from}: protocol-relative link -> ${href}`)
      return null
    }
    let path = href.split(/[?#]/)[0]
    if (prefix && (path === prefix || path.startsWith(`${prefix}/`))) path = path.slice(prefix.length) || '/'
    path = path.replace(/\/+$/, '') || '/'
    if (!served.has(path)) problems.push(`${from}: links to a page this city does not serve -> ${href}`)
    return path
  }

  const link = (from: string, href: string) => {
    const to = toPath(from, href)
    if (to !== null && to !== from) edges.get(from)?.add(to)
  }
  const crumb = (page: string, target: BreadcrumbTarget) => {
    const trail = breadcrumbs(c, target)
    crumbs.set(page, trail.length)
    for (const item of trail.slice(0, -1)) link(page, item.href)
  }

  const { site, innerSite } = siteData(c)
  const chrome = [
    ...site.nav.map((l) => l.href),
    ...site.serviceNav.map((l) => l.href),
    site.bookingUrl,
    innerSite.bookUrl,
    ...['/', '/blog', '/contact', '/faq', '/privacy-policy'].map((p) => `${prefix}${p}`.replace(/^\/\//, '/')),
  ]
  for (const page of pages) for (const href of chrome) link(page, href)

  // front page
  if (c.hasSuburbPages) for (const a of areasData(c).areas) link('/', a.href)
  for (const p of packagesData(c).packages) link('/', p.href)
  link('/', `${prefix}/cleaning-services`)
  const front = servicesData(c)
  for (const l of [...front.heroLinks, ...front.serviceIntroLinks]) link('/', l.href)

  // /home
  if (c.hasSuburbPages) for (const a of areasData(c).areas) link('/home', a.href)
  link('/home', `${prefix}/services/deep-cleaning`)
  link('/home', `${prefix}/services/move-in-move-out-cleaning`)

  // static inner pages
  for (const [page, label] of [
    ...(aboutReady(c.ops) ? ([['/about', 'About Us']] as const) : []),
    ...(areasHubReady(c) ? ([[AREAS_HUB_PATH, 'Areas We Serve']] as const) : []),
    ['/blog', 'Blog'],
    ['/contact', 'Contact'],
    ['/faq', 'FAQ'],
    ['/cleaning-services', 'Cleaning Services'],
    ['/privacy-policy', 'Privacy Policy'],
  ] as const) {
    crumb(page, { kind: 'page', label, path: page })
  }
  for (const slug of SERVICE_SLUGS) link('/cleaning-services', `${prefix}/services/${slug}`)
  link('/faq', `${prefix}/contact`)
  if (c.city === 'Austin' || c.city === 'Alexandria' || c.city === 'Bowie') {
    link('/faq', `${prefix}/cleaning-services`)
    link('/faq', `${prefix}/areas-we-serve`)
    link('/faq', `${prefix}/book-now`)
    if (c.city === 'Austin') {
      link('/book-now', `${prefix}/faq`)
      link('/book-now', `${prefix}/contact`)
    }
  }
  link('/blog', `${prefix}/cleaning-services`)
  link('/blog', `${prefix}/book-now`)
  if (aboutReady(c.ops)) {
    link('/about', `${prefix}/contact`)
    link('/about', `${prefix}/book-now`)
    if (c.city === 'Bowie') {
      link('/about', `${prefix}/areas-we-serve`)
      link('/about', `${prefix}/faq`)
      link('/about', `${prefix}/blog`)
    }
  }
  if (c.city === 'Bowie') {
    link('/blog', `${prefix}/about`)
    link('/blog', `${prefix}/areas-we-serve`)
    link('/blog', `${prefix}/faq`)
  }
  if (areasHubReady(c)) {
    const hub = areasWeServeData(c)
    for (const area of hub.areas) link(AREAS_HUB_PATH, area.href)
    link(AREAS_HUB_PATH, hub.servicesHref)
    link(AREAS_HUB_PATH, hub.bookHref)
    if (c.city === 'Bowie') {
      link(AREAS_HUB_PATH, `${prefix}/about`)
      link(AREAS_HUB_PATH, `${prefix}/faq`)
      link(AREAS_HUB_PATH, `${prefix}/blog`)
    }
  }
  const guide = cityGuide(c)
  if (guide) {
    crumb(guide.path, { kind: 'page', label: guide.navLabel, path: guide.path })
    for (const item of guide.links) link(guide.path, item.href)
    link('/blog', `${prefix}${guide.path}`)
    if (areasHubReady(c)) link(AREAS_HUB_PATH, `${prefix}${guide.path}`)
  }

  // service pages
  for (const slug of SERVICE_SLUGS) {
    const page = `/services/${slug}`
    crumb(page, { kind: 'service', slug })
    if (c.hasSuburbPages) for (const a of areasData(c).areas) link(page, a.href)
    const entry = serviceBySlug(slug)
    if (entry?.kind === 'template') for (const l of entry.content(c).whatIs.localLinks ?? []) link(page, l.href)
    if (entry?.kind === 'bespoke') for (const l of moveOutData(c).whyMoveOut.row1.localLinks ?? []) link(page, l.href)
  }

  // area pages
  if (c.hasSuburbPages) {
    for (const suburb of c.research.suburbs) {
      const page = `/${suburb.slug}`
      crumb(page, { kind: 'area', name: suburb.name, slug: suburb.slug })
      const data = suburbData(c, suburb)
      for (const l of [...data.hero.links, ...data.houseCleaning.links, ...data.benefits.links]) link(page, l.href)
      for (const l of data.nearby.links) link(page, l.href)
      for (const l of data.otherServices.links) link(page, l.href)
    }
  }

  // recruiting pages: one job page and one partner page per site
  const recruiting = recruitingFor(c)
  if (recruiting) {
    const band = homeRecruitBand(c)
    if (band) link('/', band.link.href)
    const contactLine = contactRecruitLine(c)
    if (contactLine) link('/contact', contactLine.link.href)
    if (recruiting.jobs) {
      const page = jobPath(recruiting.slug)
      crumb(page, { kind: 'page', label: 'Cleaning Jobs', path: page })
      const main = jobPageData(c, recruiting)
      for (const l of [...main.related, ...main.sections.flatMap((s) => s.links ?? [])]) link(page, l.href)
      for (const areaPage of recruiting.areaPages) {
        const path = jobPath(areaPage.slug)
        crumb(path, { kind: 'page', label: 'Cleaning Jobs', path: page })
        link(path, `${prefix}${page}`)
        const data = jobPageData(c, recruiting, areaPage)
        for (const l of [...data.related, ...data.sections.flatMap((s) => s.links ?? [])]) link(path, l.href)
      }
      if (c.hasSuburbPages) {
        for (const area of c.research.suburbs) {
          const line = areaRecruitLine(c, area)
          if (line) link(`/${area.slug}`, line.link.href)
        }
      }
    }
    if (recruiting.partner) {
      const page = partnerPath(recruiting.slug)
      crumb(page, { kind: 'page', label: 'Subcontract Work', path: page })
      for (const l of partnerPageData(c, recruiting).related) link(page, l.href)
    }
  }

  return { pages, edges, crumbs, problems }
}

/** page -> the pages that link to it */
export function inbound(graph: LinkGraph): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>(graph.pages.map((p) => [p, new Set<string>()]))
  for (const [from, targets] of graph.edges) for (const to of targets) out.get(to)?.add(from)
  return out
}
