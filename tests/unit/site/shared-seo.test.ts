import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { frontPageMeta } from '@/site/data/meta'
import { csH1, csMeta } from '@/site/data/cleaning-services'
import { suburbData } from '@/site/data/suburb'
import { contactData } from '@/site/data/contact'
import { aboutData } from '@/site/data/about'
import { packagesData } from '@/site/data/packages'
import { faqs, faqsFor } from '@/site/data/faqs'
import { contextualLinkGraph } from '@/site/data/contextual-links'
import { recruitingFor } from '@/server/recruiting/config'
import { jobPageData } from '@/site/data/recruiting'
import { isMinneapolis, fitTitle, shortAreaName } from '@/site/data/clone-city'

const minneapolis = await getCity('minneapolis')
const austin = await getCity('austin')
const orlando = await getCity('orlando')
const houston = await getCity('houston')
const generated = [austin, orlando, houston]

describe('clone-city helpers', () => {
  it('treats only Minneapolis as the clone city', () => {
    expect(isMinneapolis(minneapolis)).toBe(true)
    expect(generated.every((c) => !isMinneapolis(c))).toBe(true)
  })

  it('shortens parenthetical area names and drops the brand when a title would overflow', () => {
    expect(shortAreaName('South Congress (SoCo)')).toBe('South Congress')
    expect(fitTitle('House Cleaning in South Congress, TX')).toBe('House Cleaning in South Congress, TX | Ivy Cleans')
    const long = 'House Cleaning in A Very Long Neighborhood Name Indeed, TX'
    expect(fitTitle(long).endsWith('| Ivy Cleans')).toBe(false)
    expect(fitTitle(long)).toBe(long)
  })
})

describe('Minneapolis keeps the clone titles, H1s, and copy', () => {
  it('keeps the homepage and packages titles', () => {
    expect(frontPageMeta(minneapolis).title).toBe('House Cleaning Services in Minneapolis, MN | Ivy Cleans')
    expect(csH1(minneapolis)).toBe('House Cleaning Services in Minneapolis, MN')
    expect(csMeta(minneapolis).title).toBe('House Cleaning Packages in Minneapolis, MN | Ivy Cleans')
  })

  it('keeps clone contact, about, suburb, packages, and FAQ copy', () => {
    expect(contactData(minneapolis).contactMeta.title).toBe('Contact Ivy Cleans | House Cleaning in Minneapolis, MN')
    expect(contactData(minneapolis).contactHeader.h2a).toBe('Contact Ivy Cleans in Minneapolis, MN')
    expect(aboutData(minneapolis).h1).toBe('About Ivy Cleans in Minneapolis, MN')
    const savage = minneapolis.research.suburbs.find((s) => s.name === 'Savage')!
    const area = suburbData(minneapolis, savage)
    expect(area.suburbMeta.title).toBe('House Cleaning Service in Savage, MN | Ivy Cleans')
    expect(area.houseCleaning.heading).toBe('House Cleaning Savage MN')
    expect(area.otherServices.links).toHaveLength(3)
    expect(packagesData(minneapolis).packagesIntro).toContain('Under this section, we provide')
    expect(packagesData(minneapolis).packages[0].text).toContain('worry-free')
    expect(faqsFor(minneapolis)).toEqual(faqs)
    expect(faqs.some((f) => f.a.includes('extensive cleansing of your residence'))).toBe(true)
  })
})

describe('generated cities share the Austin SEO templates', () => {
  it('aligns homepage and packages titles and H1s', () => {
    for (const city of generated) {
      expect(frontPageMeta(city).title).toBe(`House Cleaning in ${city.city}, ${city.state} | Ivy Cleans`)
      expect(csH1(city)).toBe(`House Cleaning Packages in ${city.city}, ${city.state}`)
      expect(csMeta(city).title).toBe(`House Cleaning Packages in ${city.city}, ${city.state} | Ivy Cleans`)
    }
  })

  it('uses topic-first contact and about titles', () => {
    for (const city of generated) {
      expect(contactData(city).contactMeta.title).toBe(`House Cleaning Contact in ${city.city}, ${city.state} | Ivy Cleans`)
      expect(aboutData(city).meta.title).toBe(`About ${city.city} House Cleaning | Ivy Cleans`)
      expect(aboutData(city).h1).toBe(`About ${city.city} House Cleaning`)
    }
  })

  it('aligns area titles with H1s and uses buyer-question headings', () => {
    for (const city of generated) {
      for (const suburb of city.research.suburbs) {
        const data = suburbData(city, suburb)
        const short = shortAreaName(suburb.name)
        const place = city.areaSeo?.[suburb.slug] ? `${short}, ${city.city}` : `${short}, ${city.state}`
        expect(data.suburbMeta.title.startsWith(`House Cleaning in ${place}`)).toBe(true)
        expect(data.suburbMeta.title.length).toBeLessThanOrEqual(60)
        expect(data.hero.titleLines).toEqual(['House Cleaning in', place])
        expect(data.houseCleaning.heading).toBe(`What does house cleaning in ${short} cover?`)
        expect(data.otherServices.links.some((l) => l.href.includes('/services/apartment-cleaning'))).toBe(true)
        expect(data.otherServices.links.some((l) => l.href.includes('/services/airbnb-cleaning'))).toBe(true)
        expect(data.otherServices.links.some((l) => l.href.includes('/cleaning-services'))).toBe(true)
        expect(data.otherServices.links.some((l) => l.href.includes('/services/pre-listing-cleaning'))).toBe(true)
      }
    }
  })

  it('cleans package and FAQ filler', () => {
    for (const city of generated) {
      const intro = packagesData(city).packagesIntro.toLowerCase()
      const cards = packagesData(city).packages.map((p) => p.text).join(' ').toLowerCase()
      const faq = faqsFor(city).map((f) => `${f.q} ${f.a}`).join(' ').toLowerCase()
      expect(intro).not.toContain('under this section')
      expect(cards).not.toMatch(/worry-free|meticulously/)
      expect(faq).not.toContain('extensive cleansing of your residence')
      expect(`${intro} ${cards} ${faq}`).not.toMatch(/[—–]/)
    }
  })

  it('gives money pages at least 3 contextual inbound links', () => {
    for (const city of generated) {
      const graph = contextualLinkGraph(city)
      expect(graph.orphanMoneyPages, city.city).toEqual([])
    }
  })

  it('drops pay ranges from recruiting job titles', () => {
    for (const city of generated) {
      const recruiting = recruitingFor(city)
      if (!recruiting?.jobs) continue
      const title = jobPageData(city, recruiting).meta.title
      expect(title).not.toMatch(/\$\d/)
      expect(title.length).toBeLessThanOrEqual(60)
    }
  })
})
