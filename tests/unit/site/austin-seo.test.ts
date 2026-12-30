import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { csMeta } from '@/site/data/cleaning-services'
import { frontPageMeta } from '@/site/data/meta'
import { packagesData } from '@/site/data/packages'
import { servicesData } from '@/site/data/services'
import { llmsTxt } from '@/site/data/llms'
import { faqPageJsonLd, localBusinessJsonLd } from '@/site/data/structured-data'
import { mapSrc } from '@/site/data/maps'
import { sitemapPaths } from '@/app/sitemap'
import { linkGraph } from '@/site/data/link-graph'
import { SERVICE_SLUGS, serviceBySlug, serviceH1, serviceTitle } from '@/site/data/services/registry'
import { cityGuide } from '@/site/data/cleaning-tips'
import { suburbData } from '@/site/data/suburb'
import { faqPageItemsFor } from '@/site/data/faq-page'
import { bookData } from '@/site/data/book'
import { areasWeServeData } from '@/site/data/areas-we-serve'
import { sitePaths } from '@/site/data/routes'

const austin = await getCity('austin')
const minneapolis = await getCity('minneapolis')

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
      'mueller',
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

  it('shows a city-level map from city and state, and emits service-area LocalBusiness without a street', () => {
    const cityEmbed = 'https://www.google.com/maps?q=Austin%2C%20TX&z=11&output=embed'
    expect(mapSrc(austin, 'front')).toBe(cityEmbed)
    expect(mapSrc(austin, 'contact')).toBe(cityEmbed)
    expect(mapSrc(austin, 'front')).not.toContain('staffed')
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
    for (const path of ['/', '/book-now', '/cleaning-services', '/services/standard-cleaning', '/round-rock', '/mueller', '/cleaning-tips']) {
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
    expect(text).toContain('https://www.ivycleansaustin.com/mueller')
    expect(text).toContain('https://www.ivycleansaustin.com/cleaning-tips')
    expect(text).toContain('(512) 273-3392')
    expect(text).toContain('does not publish a fixed price list')
    expect(text).toContain('https://www.ivycleansaustin.com/sitemap.xml')
    expect(text).not.toMatch(/\$\d/)
    expect(text.toLowerCase()).not.toMatch(/commercial|janitorial|office cleaning/)
  })
})

describe('Austin Wave 1 pages', () => {
  it('publishes Mueller with matching title, H1, slots, and money-page links', () => {
    expect(sitePaths(austin)).toContain('/mueller')
    expect(sitemapPaths(austin)).toContain('/mueller')
    const mueller = austin.research.suburbs.find((s) => s.slug === 'mueller')!
    const data = suburbData(austin, mueller)
    expect(data.suburbMeta.title).toBe('House Cleaning in Mueller, Austin | Ivy Cleans')
    expect(data.suburbMeta.title.length).toBeLessThanOrEqual(60)
    expect(data.hero.titleLines.join(' ')).toBe('House Cleaning in Mueller, Austin')
    expect(data.hero.paragraphs[0]).toContain('Mueller')
    expect(areasWeServeData(austin).areas.some((a) => a.href.endsWith('/mueller'))).toBe(true)
    expect(areasWeServeData(austin).areas.some((a) => a.name === 'Mueller')).toBe(true)
    const hrefs = [
      ...data.hero.links.map((l) => l.href),
      ...data.houseCleaning.links.map((l) => l.href),
      ...data.benefits.links.map((l) => l.href),
      ...data.otherServices.links.map((l) => l.href),
    ]
    for (const path of [
      '/services/apartment-cleaning',
      '/services/standard-cleaning',
      '/services/deep-cleaning',
      '/cleaning-services',
      '/book-now',
    ]) {
      expect(hrefs.some((href) => href.endsWith(path)), path).toBe(true)
    }
    expect(linkGraph(austin).edges.get('/areas-we-serve')?.has('/mueller')).toBe(true)
    expect((localBusinessJsonLd(austin).areaServed as { name: string }[]).map((a) => a.name)).toContain('Mueller')
  })

  it('enables the Austin climate guide and keeps Minneapolis without one', () => {
    const guide = cityGuide(austin)
    expect(guide).not.toBeNull()
    expect(guide!.meta.title.length).toBeLessThanOrEqual(60)
    expect(guide!.h1).toBe(guide!.meta.title)
    expect(sitePaths(austin)).toContain('/cleaning-tips')
    expect(sitemapPaths(austin)).toContain('/cleaning-tips')
    expect(cityGuide(minneapolis)).toBeNull()
    const text = [guide!.intro, ...guide!.faqs.flatMap((f) => [f.q, f.a])].join(' ').toLowerCase()
    expect(text).toContain('cedar')
    expect(text).toContain('oak')
    expect(text).toContain('edwards aquifer')
    expect(text).toContain('humidity')
    expect(text).not.toMatch(/commercial|office|janitorial/)
    const graph = linkGraph(austin)
    expect(graph.edges.get('/cleaning-tips')?.has('/services/standard-cleaning')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/services/deep-cleaning')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/cleaning-services')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/book-now')).toBe(true)
  })

  it('rewrites the Austin FAQ and keeps JSON-LD in sync with the visible answers', () => {
    const items = faqPageItemsFor(austin)
    expect(items.map((i) => i.q)).toContain('How do free quotes work?')
    expect(items.map((i) => i.q)).toContain('Which Austin areas do you serve?')
    expect(items.find((i) => i.q.includes('areas'))?.a).toContain('Mueller')
    expect(items.find((i) => i.q.includes('pay'))?.a.toLowerCase()).toContain('after the visit')
    expect(faqPageItemsFor(minneapolis).map((i) => i.q)).toContain('Do you accept online bookings?')
    const node = faqPageJsonLd(items)
    expect((node.mainEntity as { name: string }[]).map((q) => q.name)).toEqual(items.map((i) => i.q))
    expect(linkGraph(austin).edges.get('/faq')?.has('/book-now')).toBe(true)
  })

  it('adds an Austin after-quote block and leaves Minneapolis booking labels unchanged', () => {
    const austinBook = bookData(austin)
    expect(austinBook.afterQuote?.heading).toBe('What happens after you request a quote')
    expect(austinBook.bookSubmitLabel).toBe('Request a quote')
    expect(austinBook.bookFields[0].label).toBe('What type of service are you looking for?')
    const mn = bookData(minneapolis)
    expect(mn.afterQuote).toBeNull()
    expect(mn.bookSubmitLabel).toBe('Claim')
    expect(mn.bookFields[0].label).toBe('What Type of Service Are Your Looking For?')
  })
})
