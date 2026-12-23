import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { apartmentCleaningData } from '@/site/data/services/apartment'
import { airbnbCleaningData } from '@/site/data/services/airbnb'
import { postConstructionCleaningData } from '@/site/data/services/post-construction'
import { preListingCleaningData } from '@/site/data/services/pre-listing'
import { moveOutData } from '@/site/data/move-out'
import { metaDescription } from '@/site/data/meta'
import { BANNED_PHRASES } from '@/server/content/quality'
import { SERVICE_LOCAL_SLUGS } from '@/server/content/slots'
import { faqs } from '@/site/data/faqs'
import { faqPageItems } from '@/site/data/faq-page'
import { suburbData } from '@/site/data/suburb'

const minneapolis = await getCity('minneapolis')

describe('Minneapolis money-page SEO copy', () => {
  it('stores a local paragraph for all seven services', () => {
    for (const slug of [...SERVICE_LOCAL_SLUGS, 'move-in-move-out-cleaning']) {
      const text = minneapolis.sections[`service.${slug}.local`]
      expect(typeof text, slug).toBe('string')
      expect((text as string).length, slug).toBeGreaterThan(200)
      expect((text as string).toLowerCase()).toContain('minneapolis')
    }
  })

  it('uses the exact phrase apartment cleaning on the apartment page', () => {
    const page = apartmentCleaningData(minneapolis)
    const blob = `${page.meta.description} ${page.hero.paragraphs.join(' ')} ${page.whatIs.local ?? ''}`.toLowerCase()
    expect(blob).toContain('apartment cleaning')
  })

  it('keeps service meta descriptions in the 140-155 character range after truncation', () => {
    const descriptions = [
      metaDescription(apartmentCleaningData(minneapolis).meta.description),
      metaDescription(airbnbCleaningData(minneapolis).meta.description),
      metaDescription(postConstructionCleaningData(minneapolis).meta.description),
      metaDescription(preListingCleaningData(minneapolis).meta.description),
      metaDescription(moveOutData(minneapolis).moveOutMeta.description),
    ]
    for (const description of descriptions) {
      expect(description.length).toBeGreaterThanOrEqual(140)
      expect(description.length).toBeLessThanOrEqual(155)
      expect(description.toLowerCase()).not.toContain('look no further')
    }
  })

  it('aligns homepage window copy with the FAQ: no standalone window cleaning', () => {
    const home = [
      ...(minneapolis.sections['services.heroParagraphs'] as string[]),
      ...(minneapolis.sections['services.serviceIntro'] as string[]),
      minneapolis.sections['services.cards.window'] as string,
      faqs.find((f) => f.q.includes('maid service'))?.a ?? '',
    ]
      .join(' ')
      .toLowerCase()
    expect(home).toContain('do not offer standalone window cleaning')
    expect(faqPageItems.find((i) => i.q.toLowerCase().includes('window cleaning'))?.a.toLowerCase()).toContain(
      'no niche type services such as carpet cleaning and window cleaning',
    )
  })

  it('keeps generated Minneapolis copy free of banned phrases and em dashes', () => {
    const texts = Object.values(minneapolis.sections).flatMap((v) => (Array.isArray(v) ? v : [v]))
    for (const text of texts) {
      expect(text).not.toMatch(/[—–]/)
      for (const phrase of BANNED_PHRASES) {
        expect(text.toLowerCase()).not.toContain(phrase)
      }
    }
  })

  it('leads suburb snippets with house and home cleaning and names the suburb in the closing CTA', () => {
    for (const suburb of minneapolis.research.suburbs) {
      const data = suburbData(minneapolis, suburb)
      expect(data.suburbMeta.description).toContain(`${suburb.name}, MN`)
      expect(data.suburbMeta.description.toLowerCase()).toContain('house')
      expect(data.suburbMeta.description.endsWith('.')).toBe(true)
      expect(data.suburbMeta.description).not.toContain('…')
      expect(data.suburbMeta.description.length).toBeGreaterThanOrEqual(135)
      expect(data.suburbMeta.description.length).toBeLessThanOrEqual(155)
      expect(data.closing.paragraph).toBe(`Contact us today to discuss your deep cleaning requirements in ${suburb.name}.`)
    }
  })

  it('gives every Minneapolis suburb at least one in-list neighbor and keeps stored slugs', () => {
    const slugs = minneapolis.research.suburbs.map((s) => s.slug)
    expect(slugs).toContain('cleaning-service-woodbury')
    expect(slugs).toContain('cleaning-services-eden-prairie')
    expect(slugs).toContain('cleaning-services-lakeville')
    for (const suburb of minneapolis.research.suburbs) {
      expect(suburb.neighbors?.length, suburb.slug).toBeGreaterThan(0)
      for (const neighbor of suburb.neighbors ?? []) {
        expect(slugs).toContain(neighbor)
        const other = minneapolis.research.suburbs.find((s) => s.slug === neighbor)
        expect(other?.neighbors).toContain(suburb.slug)
      }
    }
  })
})
