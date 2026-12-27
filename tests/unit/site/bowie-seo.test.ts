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
import { servicesData } from '@/site/data/services'

const bowie = await getCity('bowie')
const minneapolis = await getCity('minneapolis')

describe('Bowie SEO upgrade', () => {
  it('is a live city on www.ivycleansbowie.com with 8 areas', () => {
    expect(bowie.status).toBe('live')
    expect(bowie.domain).toBe('www.ivycleansbowie.com')
    expect(bowie.hasSuburbPages).toBe(true)
    expect(bowie.research.suburbs.map((s) => s.slug)).toEqual([
      'belair-at-bowie',
      'pointer-ridge',
      'glenn-dale',
      'crofton',
      'woodmore',
      'old-town-bowie',
      'fairwood',
      'mitchellville',
    ])
    expect(bowie.research.suburbs.find((s) => s.slug === 'belair-at-bowie')?.name).toBe('Belair at Bowie')
  })

  it('publishes a grounded about story and a meta description that does not promise reviews', () => {
    const about = aboutData(bowie)
    expect(about.story?.join(' ').split(/\s+/).length).toBeGreaterThan(80)
    expect(about.story?.join(' ')).toContain('residential')
    expect(about.story?.join(' ')).toContain('quoted')
    expect(about.reviews).toEqual([])
    expect(about.meta.description.toLowerCase()).not.toContain('customers say')
    expect(about.meta.description.toLowerCase()).not.toContain('testimonial')
    expect(bowie.sections[ABOUT_STORY_SLOT]).toBeTruthy()
  })

  it('gives each templated service and the move-out page a distinct local section', () => {
    const locals = [
      ...SERVICE_LOCAL_SLUGS.map((slug) => String(bowie.sections[`service.${slug}.local`])),
      String(bowie.sections['service.move-in-move-out-cleaning.local']),
    ]
    expect(locals.every((text) => text.length > 200)).toBe(true)
    expect(new Set(locals).size).toBe(locals.length)
    const blob = locals.join(' ').toLowerCase()
    expect(blob).not.toContain('44 inches')
    expect(blob).not.toContain('nadia')
    expect(blob).not.toContain('260 homes')
    expect(blob).not.toContain('belair (at bowie)')
    expect(moveOutData(bowie).whyMoveOut.row1.local).toContain('Move-in and move-out')
    expect(apartmentCleaningData(bowie).meta.description.toLowerCase()).not.toContain('shared hallway')
  })

  it('diversifies area copy and drops the recycled local boilerplate', () => {
    const blob = bowie.research.suburbs
      .flatMap((s) => [
        bowie.sections[`suburb.${s.slug}.intro`],
        bowie.sections[`suburb.${s.slug}.homes`],
        bowie.sections[`suburb.${s.slug}.local`],
      ])
      .join(' ')
      .toLowerCase()
    expect(blob).not.toContain('44 inches')
    expect(blob).not.toContain('nadia')
    expect(blob).not.toContain('260 homes')
    expect(blob).not.toContain('near the end of their lives')
    expect(blob).not.toContain('still going up')
    expect(String(bowie.sections['suburb.crofton.local']).toLowerCase()).not.toContain('mildew on basement')
    const locals = bowie.research.suburbs.map((s) => String(bowie.sections[`suburb.${s.slug}.local`]))
    expect(new Set(locals).size).toBe(8)
  })

  it('gives each area page a Bowie title, unique meta, FAQs, and natural nearby labels', () => {
    const descriptions = new Set<string>()
    for (const suburb of bowie.research.suburbs) {
      const data = suburbData(bowie, suburb)
      expect(data.suburbMeta.title).toContain('Bowie')
      expect(data.suburbMeta.title.startsWith('House Cleaning in ')).toBe(true)
      expect(data.suburbMeta.title.length).toBeLessThanOrEqual(60)
      expect(data.suburbMeta.description.length).toBeGreaterThanOrEqual(135)
      expect(data.suburbMeta.description.length).toBeLessThanOrEqual(155)
      descriptions.add(data.suburbMeta.description)
      expect(data.faqs.length).toBeGreaterThanOrEqual(3)
      expect(data.faqs.length).toBeLessThanOrEqual(4)
      expect(data.hero.titleLines[1]).toContain('Bowie')
      expect(data.hero.titleLines.join(' ')).not.toContain('Belair, MD')
      expect(suburb.neighbors?.length).toBeGreaterThan(0)
      for (const link of data.nearby.links) {
        expect(link.label.startsWith('House cleaning in ')).toBe(true)
        expect(link.label).not.toContain('Belair (at Bowie)')
        expect(link.label).not.toContain('neighbors')
      }
      const faqNode = faqPageJsonLd(data.faqs)
      expect(faqNode['@type']).toBe('FAQPage')
    }
    expect(descriptions.size).toBe(8)
    expect(suburbData(bowie, { name: 'Belair at Bowie', slug: 'belair-at-bowie' }).suburbMeta.title).toContain(
      'Belair at Bowie',
    )
  })

  it('standardizes hours, booking labels, and LocalBusiness opening hours', () => {
    expect(contactData(bowie).contactInfo.hours.join(' ')).toContain('8:00 AM')
    expect(contactData(bowie).contactInfo.hours.join(' ')).toContain('5:00 PM')
    expect(bookData(bowie).bookLeadIn.hours).toBe('We’re available 8:00 AM to 5:00 PM daily')
    expect(bookData(bowie).bookFields[0].label).toBe('What type of service are you looking for?')
    expect(bookData(bowie).bookFields[1].label).toBe('How would you describe your home right now?')
    const dirty = bookData(bowie).bookFields[1]
    if (dirty.kind !== 'select') throw new Error('home condition field must be a select')
    expect(dirty.options[2].label).toBe('Very Dirty (The home needs a thorough reset)')
    expect(bookData(minneapolis).bookLeadIn.hours).toBe('We’re Available Monday-Friday 7 am-7 pm')
    const node = localBusinessJsonLd(bowie)
    expect(node.openingHoursSpecification).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '17:00',
      },
    ])
  })

  it('rewrites the FAQ, cleaning tips, llms.txt, homepage cards, and recruiting local copy', () => {
    const faq = faqPageItemsFor(bowie).map((item) => `${item.q} ${item.a}`).join(' ').toLowerCase()
    expect(faq).not.toContain('fully automated and frictionless')
    expect(faq).toContain('8:00 am to 5:00 pm')
    expect(faq).toContain('reachable interior glass')
    const cards = servicesData(bowie).services.map((s) => s.text.toLowerCase()).join(' ')
    expect(cards).toContain('part of the house clean')
    expect(cards).toContain('windows only')
    expect(cards).toContain('furniture-only appointment')
    const guide = cityGuide(bowie)
    expect(guide).not.toBeNull()
    expect(sitePaths(bowie)).toContain('/cleaning-tips')
    expect(sitemapPaths(bowie)).toContain('/cleaning-tips')
    const brief = llmsTxt(bowie)
    expect(brief).toContain('https://www.ivycleansbowie.com/faq')
    expect(brief).toContain('/cleaning-tips')
    expect(brief.split('/areas-we-serve').length - 1).toBe(1)
    expect(brief).not.toMatch(/\$\d/)
    const recruiting = recruitingFor(bowie)
    expect(recruiting?.partner).toBeTruthy()
    const partner = JSON.stringify(partnerPageData(bowie, recruiting!)).toLowerCase()
    expect(partner).not.toContain('homes in woodmore:')
    expect(partner).not.toContain('homes in crofton:')
    expect(partner).not.toContain('belair (at bowie)')
    const areaField = recruitFormFields('partner', bowie).find((f) => f.name === 'serviceArea')
    expect(areaField?.placeholder?.toLowerCase()).toContain('belair at bowie')
    expect(areaField?.placeholder).not.toMatch(/Edina|Bloomington|Minneapolis/)
  })

  it('keeps Bowie copy residential, quote-only, and free of other-city leaks', () => {
    const blob = JSON.stringify({
      sections: bowie.sections,
      about: aboutData(bowie),
      faq: faqPageItemsFor(bowie),
      guide: cityGuide(bowie),
    }).toLowerCase()
    expect(blob).not.toMatch(/minneapolis|orlando|austin|houston|alexandria/)
    expect(blob).not.toMatch(/commercial cleaning|office cleaning|janitorial services/)
    expect(blob).toContain('homes only')
    expect(blob).not.toMatch(/\$\d/)
    expect(linkGraph(bowie).problems).toEqual([])
  })
})
