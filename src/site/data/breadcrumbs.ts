import type { CityContent } from '@/server/content/types'
import { cityHref } from '@/server/content/interpolate'
import { serviceBySlug, type ServiceSlug } from './services/registry'

// One trail per page kind, rendered by Breadcrumbs.tsx as both the nav and BreadcrumbList JSON-LD.
// Home › Services › {service} | Home › Service Areas › {area} | Home › Blog › {post} | Home › {page}. /home gets none.
export type Crumb = { label: string; href: string }

export type BreadcrumbTarget =
  | { kind: 'page'; label: string; path: string }
  | { kind: 'service'; slug: ServiceSlug }
  | { kind: 'area'; name: string; slug: string }
  | { kind: 'post'; title: string; slug: string }

// cities without suburb pages still point the unused area crumb at the front-page list
export const AREAS_PATH = '/#areas'
export const SERVICES_PATH = '/cleaning-services'

export function breadcrumbs(
  c: Pick<CityContent, 'city' | 'status'> & { hasSuburbPages?: boolean },
  target: BreadcrumbTarget,
): Crumb[] {
  const home: Crumb = { label: 'Home', href: cityHref(c, '/') }
  switch (target.kind) {
    case 'page':
      return [home, { label: target.label, href: cityHref(c, target.path) }]
    case 'service': {
      const entry = serviceBySlug(target.slug)
      return [
        home,
        { label: 'Services', href: cityHref(c, SERVICES_PATH) },
        { label: entry?.name ?? target.slug, href: cityHref(c, `/services/${target.slug}`) },
      ]
    }
    case 'area':
      return [
        home,
        { label: 'Service Areas', href: cityHref(c, c.hasSuburbPages ? '/areas-we-serve' : AREAS_PATH) },
        { label: target.name, href: cityHref(c, `/${target.slug}`) },
      ]
    case 'post':
      return [
        home,
        { label: 'Blog', href: cityHref(c, '/blog') },
        { label: target.title, href: cityHref(c, `/blog/${target.slug}`) },
      ]
  }
}

const ABSOLUTE_HTTPS = /^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#][^\s]*)?$/i

/** Absolute https URL for a crumb, or undefined when the city has no live origin (draft preview). */
export function breadcrumbItemUrl(href: string, origin?: string): string | undefined {
  if (ABSOLUTE_HTTPS.test(href)) return href
  if (!origin || !ABSOLUTE_HTTPS.test(origin.endsWith('/') ? origin.slice(0, -1) : origin)) return undefined
  const base = origin.replace(/\/$/, '')
  if (href === '/' || href === '') return `${base}/`
  const path = href.startsWith('/') ? href : `/${href}`
  return `${base}${path}`
}

/**
 * BreadcrumbList for a trail. Live cities emit absolute https items.
 * The last crumb omits `item` (Google uses the containing page URL).
 * Drafts without an origin omit `item` rather than emit a relative path, which Search Console rejects.
 */
export function breadcrumbListJsonLd(trail: Crumb[], origin?: string): Record<string, unknown> {
  const last = trail.length - 1
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => {
      const item = i === last ? undefined : breadcrumbItemUrl(crumb.href, origin)
      return {
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.label,
        ...(item ? { item } : {}),
      }
    }),
  }
}
