import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { aboutData } from '@/site/data/about'
import { bookData } from '@/site/data/book'
import { cityGuide } from '@/site/data/cleaning-tips'
import { contactData } from '@/site/data/contact'
import { faqPageItemsFor } from '@/site/data/faq-page'
import { llmsTxt } from '@/site/data/llms'
import { moveOutData } from '@/site/data/move-out'
import { apartmentCleaningData } from '@/site/data/services/apartment'
import { suburbData } from '@/site/data/suburb'
import { faqPageJsonLd, localBusinessJsonLd } from '@/site/data/structured-data'
import { sitemapPaths } from '@/app/sitemap'
import { sitePaths } from '@/site/data/routes'
import { linkGraph } from '@/site/data/link-graph'
import { SERVICE_LOCAL_SLUGS } from '@/server/content/slots'
import { partnerPageData, recruitFormFields } from '@/site/data/recruiting'
import { recruitingFor } from '@/server/recruiting/config'
import { ABOUT_STORY_SLOT } from '@/server/pipeline/about'

const alexandria = await getCity('alexandria')
const minneapolis = await getCity('minneapolis')

describe('Alexandria SEO upgrade', () => {
  it('is a live city on www.ivycleansalexandria.com with the existing 9 areas', () => {
    expect(alexandria.status).toBe('live')
    expect(alexandria.domain).toBe('www.ivycleansalexandria.com')
    expect(alexandria.hasSuburbPages).toBe(true)
    expect(alexandria.research.suburbs.map((s) => s.slug)).toEqual([
      'old-town',
      'del-ray',
      'rosemont',
      'belle-haven',
      'mount-vernon',
      'franconia',
      'kingstowne',
      'springfield',
      'arlington',
    ])
  })

  it('publishes a grounded about story and a meta description that does not promise reviews', () => {
    const about = aboutData(alexandria)
    expect(about.story?.join(' ').split(/\s+/).length).toBeGreaterThan(80)
    expect(about.story?.join(' ')).toContain('residential')
    expect(about.story?.join(' ')).toContain('quoted')
    expect(about.reviews).toEqual([])
    expect(about.meta.description.toLowerCase()).not.toContain('customers say')
    expect(about.meta.description.toLowerCase()).not.toContain('testimonial')
    expect(alexandria.sections[ABOUT_STORY_SLOT]).toBeTruthy()
  })

  it('gives each templated service and the move-out page a distinct local section', () => {
    const locals = [
      ...SERVICE_LOCAL_SLUGS.map((slug) => String(alexandria.sections[`service.${slug}.local`])),
      String(alexandria.sections['service.move-in-move-out-cleaning.local']),
    ]
    expect(locals.every((text) => text.length > 200)).toBe(true)
    expect(new Set(locals).size).toBe(locals.length)
    const blob = locals.join(' ').toLowerCase()
    expect(blob).not.toContain('78 to 191')
    expect(blob).not.toContain('claire leads')
    expect(moveOutData(alexandria).whyMoveOut.row1.local).toContain('Move-in and move-out')
    expect(apartmentCleaningData(alexandria).meta.description.toLowerCase()).not.toContain('shared hallway')
  })

  it('fixes Del Ray Metro dust and Rosemont wording, and diversifies area copy', () => {
    const delRay = [
      alexandria.sections['suburb.del-ray.intro'],
      alexandria.sections['suburb.del-ray.homes'],
      alexandria.sections['suburb.del-ray.local'],
    ].join(' ')
    expect(delRay.toLowerCase()).not.toContain('expected to push dust')
    expect(delRay.toLowerCase()).not.toContain('construction on the potomac yard')
    const rosemont = [
      alexandria.sections['suburb.rosemont.intro'],
      alexandria.sections['suburb.rosemont.homes'],
      alexandria.sections['suburb.rosemont.local'],
    ].join(' ')
    expect(rosemont).not.toContain('Colored Rosemont')
    const locals = alexandria.research.suburbs.map((s) => String(alexandria.sections[`suburb.${s.slug}.local`]))
    expect(new Set(locals).size).toBe(9)
  })

  it('gives each area page an Alexandria title, unique meta, FAQs, and natural nearby labels', () => {
    const descriptions = new Set<string>()
    for (const suburb of alexandria.research.suburbs) {
      const data = suburbData(alexandria, suburb)
      expect(data.suburbMeta.title).toContain('Alexandria')
      expect(data.suburbMeta.title.startsWith('House Cleaning in ')).toBe(true)
      expect(data.suburbMeta.title.length).toBeLessThanOrEqual(60)
      expect(data.suburbMeta.description.length).toBeGreaterThanOrEqual(135)
      expect(data.suburbMeta.description.length).toBeLessThanOrEqual(155)
      descriptions.add(data.suburbMeta.description)
      expect(data.faqs.length).toBeGreaterThanOrEqual(3)
      expect(data.faqs.length).toBeLessThanOrEqual(4)
      expect(data.hero.titleLines[1]).toContain('Alexandria')
      for (const link of data.nearby.links) {
        expect(link.label.startsWith('House cleaning in ')).toBe(true)
        expect(link.label).not.toContain('neighbors')
      }
      const faqNode = faqPageJsonLd(data.faqs)
      expect(faqNode['@type']).toBe('FAQPage')
    }
    expect(descriptions.size).toBe(9)
  })

  it('standardizes hours, booking labels, and LocalBusiness opening hours', () => {
    expect(contactData(alexandria).contactInfo.hours.join(' ')).toContain('8:00 AM')
    expect(contactData(alexandria).contactInfo.hours.join(' ')).toContain('5:00 PM')
    expect(bookData(alexandria).bookLeadIn.hours).toBe('We’re available 8:00 AM to 5:00 PM daily')
    expect(bookData(alexandria).bookFields[0].label).toBe('What type of service are you looking for?')
    expect(bookData(alexandria).bookFields[1].label).toBe('How would you describe your home right now?')
    expect(bookData(minneapolis).bookLeadIn.hours).toBe('We’re Available Monday-Friday 7 am-7 pm')
    const node = localBusinessJsonLd(alexandria)
    expect(node.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '17:00',
      },
    ])
  })

  it('rewrites the FAQ, cleaning tips, llms.txt, and recruiting local copy', () => {
    const faq = faqPageItemsFor(alexandria).map((item) => `${item.q} ${item.a}`).join(' ').toLowerCase()
    expect(faq).not.toContain('fully automated and frictionless')
    expect(faq).toContain('8:00 am to 5:00 pm')
    const guide = cityGuide(alexandria)
    expect(guide).not.toBeNull()
    expect(sitePaths(alexandria)).toContain('/cleaning-tips')
    expect(sitemapPaths(alexandria)).toContain('/cleaning-tips')
    const brief = llmsTxt(alexandria)
    expect(brief).toContain('https://www.ivycleansalexandria.com/faq')
    expect(brief).toContain('/cleaning-tips')
    expect(brief).not.toMatch(/\$\d/)
    const recruiting = recruitingFor(alexandria)
    expect(recruiting?.partner).toBeTruthy()
    const partner = JSON.stringify(partnerPageData(alexandria, recruiting!)).toLowerCase()
    expect(partner).not.toContain("housing stock is mid-")
    expect(partner).not.toContain('dutch colonial houses, along.')
    expect(partner).not.toContain('colored rosemont')
    const areaField = recruitFormFields('partner', alexandria).find((f) => f.name === 'serviceArea')
    expect(areaField?.placeholder?.toLowerCase()).toContain('old town')
    expect(areaField?.placeholder).not.toMatch(/Edina|Bloomington|Minneapolis/)
  })

  it('keeps Alexandria copy residential, quote-only, and free of other-city leaks', () => {
    const blob = JSON.stringify({
      sections: alexandria.sections,
      about: aboutData(alexandria),
      faq: faqPageItemsFor(alexandria),
      guide: cityGuide(alexandria),
    }).toLowerCase()
    expect(blob).not.toMatch(/minneapolis|orlando|austin|houston/)
    expect(blob).not.toMatch(/commercial cleaning|office cleaning|janitorial services/)
    expect(blob).toContain('homes only')
    expect(blob).not.toMatch(/\$\d/)
    expect(linkGraph(alexandria).problems).toEqual([])
  })
})
