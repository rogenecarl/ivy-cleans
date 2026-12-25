import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { csMeta } from '@/site/data/cleaning-services'
import { frontPageMeta } from '@/site/data/meta'
import { packagesData } from '@/site/data/packages'
import { servicesData } from '@/site/data/services'
import { llmsTxt } from '@/site/data/llms'
import { localBusinessJsonLd } from '@/site/data/structured-data'
import { mapSrc } from '@/site/data/maps'
import { sitemapPaths } from '@/app/sitemap'
import { linkGraph } from '@/site/data/link-graph'
import { SERVICE_SLUGS, serviceBySlug, serviceH1, serviceTitle } from '@/site/data/services/registry'

const austin = await getCity('austin')

describe('Austin SEO roast fixes', () => {
  it('is a live city on www.ivycleansaustin.com with suburb pages', () => {
    expect(austin.status).toBe('live')
    expect(austin.domain).toBe('www.ivycleansaustin.com')
    expect(austin.hasSuburbPages).toBe(true)
    expect(austin.research.suburbs.map((s) => s.slug)).toEqual([
      'round-rock',
      'georgetown',
      'cedar-park',
      'leander',
      'pflugerville',
      'hyde-park',
      'travis-heights',
      'south-congress-soco',
      'tarrytown',
    ])
  })

  it('gives the homepage and packages page different titles', () => {
    expect(frontPageMeta(austin).title).toBe('House Cleaning in Austin, TX | Ivy Cleans')
    expect(csMeta(austin).title).toBe('House Cleaning Packages in Austin, TX | Ivy Cleans')
    expect(csMeta(austin).title).not.toBe(frontPageMeta(austin).title)
  })

  it('keeps homepage and package copy residential', () => {
    const home = [
      ...servicesData(austin).heroParagraphs,
      ...servicesData(austin).serviceIntro,
      packagesData(austin).packagesIntro,
    ]
      .join(' ')
      .toLowerCase()
    expect(home).not.toMatch(/commercial|janitorial|offices|office cleaning|office upkeep/)
  })

  it('keeps maps hidden and emits service-area LocalBusiness without a street', () => {
    expect(mapSrc(austin, 'front')).toBeNull()
    expect(mapSrc(austin, 'contact')).toBeNull()
    const node = localBusinessJsonLd(austin)
    expect(node['@type']).toBe('LocalBusiness')
    expect(node.telephone).toBe('5122733392')
    expect(node.url).toBe('https://www.ivycleansaustin.com')
    expect(node.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      addressCountry: 'US',
    })
    expect((node.areaServed as { name: string }[]).map((a) => a.name)).toEqual([
      'Austin',
      ...austin.research.suburbs.map((s) => s.name),
    ])
  })

  it('lists money pages and every Austin area in the sitemap paths', () => {
    const paths = sitemapPaths(austin)
    for (const path of ['/', '/book-now', '/cleaning-services', '/services/standard-cleaning', '/round-rock']) {
      expect(paths).toContain(path)
    }
    for (const slug of SERVICE_SLUGS) expect(paths).toContain(`/services/${slug}`)
  })

  it('gives every service page a matching title and H1', () => {
    for (const slug of SERVICE_SLUGS) {
      const entry = serviceBySlug(slug)!
      expect(serviceTitle(entry, austin)).toBe(`${serviceH1(entry, austin)} | Ivy Cleans`)
      expect(serviceH1(entry, austin)).toContain('Austin, TX')
    }
  })

  it('links the homepage body to the packages page', () => {
    expect(linkGraph(austin).edges.get('/')?.has('/cleaning-services')).toBe(true)
  })

  it('publishes an llms.txt brief with Austin areas, booking, and no invented prices', () => {
    const text = llmsTxt(austin)
    expect(text).toContain('# Ivy Cleans Austin')
    expect(text).toContain('https://www.ivycleansaustin.com/book-now')
    expect(text).toContain('https://www.ivycleansaustin.com/round-rock')
    expect(text).toContain('(512) 273-3392')
    expect(text).toContain('does not publish a fixed price list')
    expect(text).toContain('https://www.ivycleansaustin.com/sitemap.xml')
    expect(text).not.toMatch(/\$\d/)
    expect(text.toLowerCase()).not.toMatch(/commercial|janitorial|office cleaning/)
  })
})
