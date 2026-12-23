import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import JsonLd from '@/site/components/JsonLd'
import { mapSrc } from '@/site/data/maps'
import { BUSINESS_ID, faqPageJsonLd, localBusinessJsonLd, serviceJsonLd } from '@/site/data/structured-data'
import { faqs } from '@/site/data/faqs'
import { faqPageItems } from '@/site/data/faq-page'
import { serviceBySlug } from '@/site/data/services/registry'
import { getCity } from '@/server/content/store'

const minneapolis = await getCity('minneapolis')
const orlando = await getCity('orlando')
const withAddress = { ...orlando, address: '123 Orange Ave, Orlando, FL 32801', contactAddress: undefined }

describe('mapSrc', () => {
  it('keeps a stored embed', () => {
    expect(mapSrc(minneapolis, 'home')).toBe(minneapolis.maps.home)
  })
  it('embeds the street address when there is no stored map', () => {
    expect(orlando.maps.front).toBeNull()
    expect(mapSrc(withAddress, 'front')).toBe(
      'https://www.google.com/maps?q=123%20Orange%20Ave%2C%20Orlando%2C%20FL%2032801&output=embed',
    )
  })
  it('is null while the address is the placeholder', () => {
    expect(orlando.address.endsWith('address pending')).toBe(true)
    expect(mapSrc(orlando, 'front')).toBeNull()
    expect(mapSrc(orlando, 'contact')).toBeNull()
  })
})

describe('localBusinessJsonLd', () => {
  it('is null without a real address', () => {
    expect(localBusinessJsonLd(orlando)).toBeNull()
  })
  it('carries name, phone, address and every area, from the city fields', () => {
    const node = localBusinessJsonLd(withAddress)!
    expect(node['@type']).toBe('LocalBusiness')
    expect(node['@id']).toBe(BUSINESS_ID)
    expect(node.name).toBe('Ivy Cleans')
    expect(node.telephone).toBe(orlando.phoneHref.replace(/^tel:\s*/, ''))
    expect(node.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '123 Orange Ave, Orlando, FL 32801',
      addressLocality: 'Orlando',
      addressRegion: 'FL',
      addressCountry: 'US',
    })
    expect((node.areaServed as { name: string }[]).map((a) => a.name)).toEqual(orlando.research.suburbs.map((s) => s.name))
    expect(node.review).toBeUndefined()
    expect(node.url).toBeUndefined()
    expect(node.geo).toBeUndefined()
  })
  it('adds url and geo for Minneapolis from the stored domain and map embed', () => {
    const node = localBusinessJsonLd(minneapolis)!
    expect(node.url).toBe('https://www.ivycleans.com')
    expect(node.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: 44.9648053,
      longitude: -93.3546582,
    })
    expect(node.areaServed).toEqual(minneapolis.research.suburbs.map((s) => ({ '@type': 'Place', name: s.name })))
    expect(node.sameAs).toBeUndefined()
  })
  it('adds reviews, photos and founding date only when the ops block has them', () => {
    const node = localBusinessJsonLd({
      ...withAddress,
      ops: {
        servingSince: '2024-03',
        photos: [{ path: '/images/a.jpg', alt: 'a' }],
        reviews: [{ quote: 'Spotless.', firstName: 'Dan', area: 'Lake Mary', date: '2025-06' }],
      },
    })!
    expect(node.foundingDate).toBe('2024-03')
    expect(node.image).toEqual(['/images/a.jpg'])
    expect(node.review).toEqual([
      { '@type': 'Review', reviewBody: 'Spotless.', author: { '@type': 'Person', name: 'Dan' }, datePublished: '2025-06' },
    ])
  })
})

describe('serviceJsonLd', () => {
  const deep = serviceBySlug('deep-cleaning')!
  it('points at the business node when the city has one', () => {
    const node = serviceJsonLd(withAddress, deep)
    expect(node['@type']).toBe('Service')
    expect(node.name).toBe('Deep Cleaning')
    expect(node.areaServed).toEqual({ '@type': 'City', name: 'Orlando' })
    expect(node.provider).toEqual({ '@id': BUSINESS_ID })
  })
  it('names the business inline when there is no address yet', () => {
    expect(serviceJsonLd(orlando, deep).provider).toEqual({
      '@type': 'LocalBusiness',
      name: 'Ivy Cleans',
      telephone: orlando.phoneHref.replace(/^tel:\s*/, ''),
    })
  })
})

describe('faqPageJsonLd', () => {
  it('mirrors the rendered FAQ questions and answers', () => {
    const node = faqPageJsonLd(faqPageItems)
    expect(node['@type']).toBe('FAQPage')
    expect((node.mainEntity as { name: string }[]).map((q) => q.name)).toEqual(faqPageItems.map((i) => i.q))
    const front = faqPageJsonLd(faqs)
    expect((front.mainEntity as { name: string }[]).map((q) => q.name)).toEqual(faqs.map((i) => i.q))
  })
})

describe('<JsonLd>', () => {
  it('renders nothing for null and escapes < in a field', () => {
    expect(renderToStaticMarkup(<JsonLd data={null} />)).toBe('')
    const html = renderToStaticMarkup(<JsonLd data={{ name: 'x</script><b>' }} />)
    expect(html.match(/<\/script>/g)?.length).toBe(1)
    expect(html).toContain('application/ld+json')
  })
})
