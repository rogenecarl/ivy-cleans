import type { CityContent } from '@/server/content/types'
import { cityHref } from '@/server/content/interpolate'
import { absoluteHref, cityOrigin } from './seo'
import { allServices } from './services/registry'
import { jobPath, partnerPath, recruitingFor } from '@/server/recruiting/config'
import { areasHubReady, AREAS_HUB_PATH } from './areas-we-serve'

/** Plain-text brief for AI crawlers. Prices stay quote-based: this business does not publish a rate card. */
export function llmsTxt(c: CityContent): string {
  const origin = cityOrigin(c)
  const href = (path: string) => (origin ? absoluteHref(c, cityHref(c, path)) : cityHref(c, path))
  const lines = [
    `# Ivy Cleans ${c.city}`,
    '',
    `> Residential house cleaning in ${c.city}, ${c.state}. Ivy Cleans books standard, deep, move-out, apartment, Airbnb, post-construction, and pre-listing visits. Every job is quoted for the home; the site does not publish a fixed price list.`,
    '',
    `- Phone: ${c.phoneDisplay}`,
    `- Book a free quote: ${href('/book-now')}`,
    `- Cleaning packages: ${href('/cleaning-services')}`,
    `- Contact: ${href('/contact')}`,
    '',
    '## Services',
    ...allServices().map((s) => `- [${s.name}](${href(`/services/${s.slug}`)})`),
  ]

  if (c.hasSuburbPages && c.research.suburbs.length > 0) {
    lines.push('', '## Service areas')
    if (areasHubReady(c)) lines.push(`- [Areas we serve](${href(AREAS_HUB_PATH)})`)
    for (const suburb of c.research.suburbs) {
      lines.push(`- [${suburb.name}](${href(`/${suburb.slug}`)})`)
    }
  }

  const recruiting = recruitingFor(c)
  if (recruiting) {
    lines.push('', '## Cleaning jobs')
    if (recruiting.jobs) lines.push(`- [House cleaning jobs in ${c.city}](${href(jobPath(recruiting.slug))})`)
    if (recruiting.partner) lines.push(`- [Cleaning subcontract work](${href(partnerPath(recruiting.slug))})`)
  }

  if (origin) {
    lines.push('', '## Optional', `- [Sitemap](${origin}/sitemap.xml)`)
  }

  return `${lines.join('\n')}\n`
}
