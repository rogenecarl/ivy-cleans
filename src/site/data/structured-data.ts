import type { CityContent } from '@/server/content/types'
import { realAddress } from '@/server/content/interpolate'
import type { ServiceEntry } from './services/registry'

export const BUSINESS_ID = '/#business'

// Everything here is rendered in code from the city's own fields; the model writes none of it.
type JsonLd = Record<string, unknown>

function telephone(c: CityContent): string {
  return c.phoneHref.replace(/^tel:\s*/i, '')
}

// Google embed pb strings store longitude as !2d and latitude as !3d.
function geoFromMaps(c: CityContent): { latitude: number; longitude: number } | undefined {
  const src = c.maps.home ?? c.maps.front ?? ''
  const match = /!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/.exec(src)
  if (!match) return undefined
  return { longitude: Number(match[1]), latitude: Number(match[2]) }
}

/** The canonical LocalBusiness node, or null while the city has no real address — a placeholder address is a wrong fact. */
export function localBusinessJsonLd(c: CityContent): JsonLd | null {
  const address = realAddress(c.address)
  if (address === undefined) return null
  const node: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': BUSINESS_ID,
    name: 'Ivy Cleans',
    telephone: telephone(c),
    address: {
      '@type': 'PostalAddress',
      streetAddress: address,
      addressLocality: c.city,
      addressRegion: c.state,
      addressCountry: 'US',
    },
    areaServed: c.research.suburbs.map((s) => ({ '@type': 'Place', name: s.name })),
  }
  if (c.domain) node.url = `https://${c.domain}`
  const geo = geoFromMaps(c)
  if (geo) node.geo = { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude }
  if (c.ops?.servingSince) node.foundingDate = c.ops.servingSince
  if (c.ops?.profiles?.length) node.sameAs = c.ops.profiles.map((p) => p.url)
  if (c.ops?.photos?.length) node.image = c.ops.photos.map((p) => p.path)
  if (c.ops?.reviews?.length) {
    node.review = c.ops.reviews.map((r) => ({
      '@type': 'Review',
      reviewBody: r.quote,
      author: { '@type': 'Person', name: r.firstName },
      ...(r.date ? { datePublished: r.date } : {}),
    }))
  }
  return node
}

/** One service page's Service node. Points at the business node when it exists, else names the business inline. */
export function serviceJsonLd(c: CityContent, entry: Pick<ServiceEntry, 'name'>): JsonLd {
  const hasBusiness = realAddress(c.address) !== undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: entry.name,
    serviceType: entry.name,
    areaServed: { '@type': 'City', name: c.city },
    provider: hasBusiness
      ? { '@id': BUSINESS_ID }
      : { '@type': 'LocalBusiness', name: 'Ivy Cleans', telephone: telephone(c) },
  }
}

/** FAQPage markup for a rendered FAQ list. Answers stay the same strings the accordion shows. */
export function faqPageJsonLd(items: readonly { q: string; a: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}
