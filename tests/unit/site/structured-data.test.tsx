import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import JsonLd from '@/site/components/JsonLd'
import { mapSrc } from '@/site/data/maps'
import { BUSINESS_ID, blogPostingJsonLd, faqPageJsonLd, localBusinessJsonLd, postalAddress, serviceJsonLd } from '@/site/data/structured-data'
import { faqs } from '@/site/data/faqs'
import { faqPageItems } from '@/site/data/faq-page'
import { serviceBySlug } from '@/site/data/services/registry'
import { getCity } from '@/server/content/store'

const minneapolis = await getCity('minneapolis')
const orlando = await getCity('orlando')
const houston = await getCity('houston')
const withAddress = {
  ...orlando,
  address: '123 Orange Ave, Orlando, FL 32801',
  contactAddress: undefined,
  ops: { ...orlando.ops, serviceAreaBusiness: undefined, cityMap: undefined },
}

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
    expect(houston.address.endsWith('address pending')).toBe(true)
    expect(mapSrc(houston, 'front')).toBeNull()
    expect(mapSrc(houston, 'contact')).toBeNull()
  })
})

describe('localBusinessJsonLd', () => {
  it('emits a locality-only address when the city has no street address', () => {
    const node = localBusinessJsonLd(houston)
    expect(node['@type']).toBe('LocalBusiness')
    expect(node.telephone).toBe(houston.phoneHref.replace(/^tel:\s*/, ''))
    expect(node.address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Houston',
      addressRegion: 'TX',
      addressCountry: 'US',
    })
    expect(node.address).not.toHaveProperty('streetAddress')
    expect(node.address).not.toHaveProperty('postalCode')
    expect((node.areaServed as { name: string }[]).map((a) => a.name)).toEqual([
      'Houston',
      ...houston.research.suburbs.map((s) => s.name),
    ])
  })
  it('carries name, phone, address and every area, from the city fields', () => {
    const node = localBusinessJsonLd(withAddress)
    expect(node['@type']).toBe('LocalBusiness')
    expect(node['@id']).toBe('https://www.ivycleansorlando.com/#business')
    expect(node.name).toBe('Ivy Cleans')
    expect(node.telephone).toBe(orlando.phoneHref.replace(/^tel:\s*/, ''))
    expect(node.email).toBe('Support@ivycleans.com')
    expect(node.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '123 Orange Ave',
      addressLocality: 'Orlando',
      addressRegion: 'FL',
      postalCode: '32801',
      addressCountry: 'US',
    })
    expect((node.areaServed as { name: string }[]).map((a) => a.name)).toEqual([
      'Orlando',
      ...orlando.research.suburbs.map((s) => s.name),
    ])
    expect(node.review).toBeUndefined()
    expect(node.url).toBe('https://www.ivycleansorlando.com')
    expect(node.geo).toBeUndefined()
  })
  it('adds url and geo for Minneapolis from the stored domain and map embed', () => {
    const node = localBusinessJsonLd(minneapolis)
    expect(node['@id']).toBe('https://www.ivycleans.com/#business')
    expect(node.url).toBe('https://www.ivycleans.com')
    expect(node.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: 44.9648053,
      longitude: -93.3546582,
    })
    expect(node.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '5821 Cedar Lake Road, West Unit 208',
      addressLocality: 'Minneapolis',
      addressRegion: 'MN',
      postalCode: '55416',
      addressCountry: 'US',
    })
    expect(node.areaServed).toEqual([
      { '@type': 'City', name: 'Minneapolis', url: 'https://www.ivycleans.com' },
      ...minneapolis.research.suburbs.map((s) => ({
        '@type': 'Place',
        name: s.name,
        url: `https://www.ivycleans.com/${s.slug}`,
      })),
    ])
    expect(node.logo).toBe('https://www.ivycleans.com/images/Logo.png')
    expect(node.image).toEqual(minneapolis.ops!.photos!.map((p) => `https://www.ivycleans.com${p.path}`))
  })
  it('adds reviews, photos and founding date only when the ops block has them', () => {
    const node = localBusinessJsonLd({
      ...withAddress,
      ops: {
        servingSince: '2024-03',
        photos: [{ path: '/images/a.jpg', alt: 'a' }],
        reviews: [{ quote: 'Spotless.', firstName: 'Dan', area: 'Lake Mary', date: '2025-06' }],
      },
    })
    expect(node.foundingDate).toBe('2024-03')
    expect(node.image).toEqual(['https://www.ivycleansorlando.com/images/a.jpg'])
    expect(node.review).toEqual([
      { '@type': 'Review', reviewBody: 'Spotless.', author: { '@type': 'Person', name: 'Dan' }, datePublished: '2025-06' },
    ])
  })
})

describe('serviceJsonLd', () => {
  const deep = serviceBySlug('deep-cleaning')!
  it('points at the business node even when the city has no street address', () => {
    const node = serviceJsonLd(withAddress, deep)
    expect(node['@type']).toBe('Service')
    expect(node.name).toBe('Deep Cleaning')
    expect(node.areaServed).toEqual({ '@type': 'City', name: 'Orlando' })
    expect(node.provider).toEqual({ '@id': 'https://www.ivycleansorlando.com/#business' })
    expect(serviceJsonLd(houston, deep).provider).toEqual({ '@id': BUSINESS_ID })
  })
})

describe('postalAddress', () => {
  it('keeps the street line and lifts city, state and ZIP out of streetAddress', () => {
    expect(postalAddress({ city: 'Orlando', state: 'FL' }, '120 W Robinson St, Orlando, FL 32801')).toEqual({
      '@type': 'PostalAddress',
      streetAddress: '120 W Robinson St',
      addressLocality: 'Orlando',
      addressRegion: 'FL',
      postalCode: '32801',
      addressCountry: 'US',
    })
  })
})

describe('blogPostingJsonLd', () => {
  it('uses the post fields and an absolute URL on a live city', () => {
    const node = blogPostingJsonLd(minneapolis, {
      id: '1',
      cityKey: 'minneapolis',
      externalId: 'x',
      slug: 'how-to-clean-bathroom-walls',
      title: 'How to clean bathroom walls',
      html: '<p>Hi</p>',
      text: 'Hi',
      excerpt: 'A short excerpt.',
      metaTitle: null,
      metaDescription: null,
      imageUrl: 'https://cdn.example/hero.png',
      imageAlt: 'A bathroom wall',
      categories: [],
      tags: [],
      publishedAt: new Date('2026-12-17T00:52:11.000Z'),
      updatedAt: new Date('2026-12-18T00:00:00.000Z'),
    })
    expect(node['@type']).toBe('BlogPosting')
    expect(node.headline).toBe('How to clean bathroom walls')
    expect(node.url).toBe('https://www.ivycleans.com/blog/how-to-clean-bathroom-walls')
    expect(node.image).toBe('https://cdn.example/hero.png')
    expect(node.datePublished).toBe('2026-12-17T00:52:11.000Z')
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
