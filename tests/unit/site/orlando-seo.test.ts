import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { csMeta } from '@/site/data/cleaning-services'
import { blogMeta, postMoneyLinks } from '@/site/data/blog'
import { areasWeServeData } from '@/site/data/areas-we-serve'
import { cityGuide } from '@/site/data/cleaning-tips'
import { suburbData } from '@/site/data/suburb'
import { SERVICE_SLUGS, serviceBySlug, serviceH1, serviceTitle } from '@/site/data/services/registry'
import { servicesData } from '@/site/data/services'
import { packagesData } from '@/site/data/packages'
import { faqPageH1, faqPageMeta } from '@/site/data/faq-page'
import { contactData } from '@/site/data/contact'
import { bookData } from '@/site/data/book'
import { frontPageMeta } from '@/site/data/meta'
import { META_DESCRIPTION_MAX, META_DESCRIPTION_MIN } from '@/site/data/meta'
import { linkGraph } from '@/site/data/link-graph'
import { cityHref } from '@/server/content/interpolate'

const orlando = await getCity('orlando')
const minneapolis = await getCity('minneapolis')

function expectSnippet(text: string) {
  expect(text.length).toBeGreaterThanOrEqual(META_DESCRIPTION_MIN)
  expect(text.length).toBeLessThanOrEqual(META_DESCRIPTION_MAX)
  expect(text.endsWith('.') || text.endsWith('!') || text.endsWith('?')).toBe(true)
  expect(text).not.toContain('…')
}

describe('Orlando title, H1, and snippet alignment', () => {
  it('aligns the hub pages around house-cleaning intent', () => {
    expect(csMeta(orlando).title).toBe('House Cleaning Packages in Orlando, FL | Ivy Cleans')
    expect(blogMeta(orlando).title).toBe('House Cleaning Tips in Orlando, FL | Ivy Cleans')
    expect(blogMeta(orlando).h1).toBe('House Cleaning Tips in Orlando, FL')
    expect(areasWeServeData(orlando).meta.title).toBe('House Cleaning Areas in Orlando, FL | Ivy Cleans')
    expect(areasWeServeData(orlando).h1).toBe('House Cleaning Areas in Orlando, FL')
    expect(cityGuide(orlando)!.h1).toBe(cityGuide(orlando)!.meta.title)
    expect(faqPageH1(orlando)).toBe('House Cleaning FAQ in Orlando, FL')
    expect(faqPageMeta(orlando).title).toContain(faqPageH1(orlando))
    expect(contactData(orlando).contactHeader.h2a).toBe('House Cleaning Contact in Orlando, FL')
    expect(contactData(orlando).contactMeta.title).toBe('House Cleaning Contact in Orlando, FL | Ivy Cleans')
    expect(frontPageMeta(orlando).title).toBe('House Cleaning in Orlando, FL | Ivy Cleans')
    expect(frontPageMeta(orlando).title.length).toBeLessThanOrEqual(60)
    expect(frontPageMeta(minneapolis).title).toBe('House Cleaning Services in Minneapolis, MN | Ivy Cleans')
  })

  it('keeps hub and booking snippets complete and in range', () => {
    for (const text of [
      csMeta(orlando).description,
      blogMeta(orlando).description,
      areasWeServeData(orlando).meta.description,
      cityGuide(orlando)!.meta.description,
      faqPageMeta(orlando).description,
      contactData(orlando).contactMeta.description,
      bookData(orlando).bookNowMeta.description,
      frontPageMeta(orlando).description,
    ]) {
      expectSnippet(text)
    }
  })

  it('gives every service page a matching title and H1 under 60 characters', () => {
    for (const slug of SERVICE_SLUGS) {
      const entry = serviceBySlug(slug)!
      const title = serviceTitle(entry, orlando)
      const h1 = serviceH1(entry, orlando)
      expect(title).toBe(`${h1} | Ivy Cleans`)
      expect(title.length).toBeLessThanOrEqual(60)
      expect(h1).toContain('Orlando, FL')
    }
  })

  it('writes a complete suburb snippet for every Orlando and Minneapolis area', () => {
    for (const city of [orlando, minneapolis]) {
      for (const suburb of city.research.suburbs) {
        const data = suburbData(city, suburb)
        expect(data.suburbMeta.description).toContain(`${suburb.name}, ${city.state}`)
        expectSnippet(data.suburbMeta.description)
        const place = city.city === 'Minneapolis' ? `${suburb.name}, ${city.state}` : `${suburb.name}, ${city.city}`
        expect(data.hero.titleLines.join(' ')).toBe(`House Cleaning in ${place}`)
        expect(data.closing.heading).toBe(`Ready to book in ${suburb.name}?`)
        expect(data.closing.paragraph).toBe(`Contact us today to book house cleaning in ${suburb.name}.`)
      }
    }
  })
})

describe('Orlando stays residential and routes posts to money pages', () => {
  it('strips commercial, office, and janitorial claims from homepage copy', () => {
    const home = [
      ...servicesData(orlando).heroParagraphs,
      ...servicesData(orlando).serviceIntro,
      packagesData(orlando).packagesIntro,
    ]
      .join(' ')
      .toLowerCase()
    expect(home).not.toMatch(/commercial|janitorial|offices|office cleaning|office upkeep/)
    expect(packagesData(minneapolis).packagesIntro.toLowerCase()).toContain('commercial cleaning')
  })

  it('sends blog posts to booking and the matching service page', () => {
    const move = postMoneyLinks(orlando, 'move-clean-guide')
    expect(move.map((l) => l.href)).toEqual([
      cityHref(orlando, '/book-now'),
      cityHref(orlando, '/services/move-in-move-out-cleaning'),
      cityHref(orlando, '/cleaning-services'),
    ])
    const deep = postMoneyLinks(orlando, 'humidity-mildew')
    expect(deep.some((l) => l.href === cityHref(orlando, '/services/deep-cleaning'))).toBe(true)
    expect(move.every((l) => l.href !== cityHref(orlando, '/'))).toBe(true)
    const graph = linkGraph(orlando)
    expect(graph.edges.get('/blog')?.has('/cleaning-services')).toBe(true)
    expect(graph.edges.get('/blog')?.has('/book-now')).toBe(true)
  })
})
