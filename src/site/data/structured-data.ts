import type { CityContent } from '@/server/content/types'
import { realAddress } from '@/server/content/interpolate'
import { absoluteHref, cityOrigin } from './seo'
import type { ServiceEntry } from './services/registry'
import type { BlogPostRecord } from '@/server/blog/types'
import {
  INTRO_VIDEO_DESCRIPTION,
  INTRO_VIDEO_DURATION,
  INTRO_VIDEO_EMBED_URL,
  INTRO_VIDEO_THUMBNAIL,
  INTRO_VIDEO_TITLE,
  INTRO_VIDEO_UPLOAD_DATE,
  INTRO_VIDEO_WATCH_URL,
} from './intro-video'
import { isMinneapolis } from './clone-city'

export const BUSINESS_ID = '/#business'

const BUSINESS_EMAIL = 'Support@ivycleans.com'
const BUSINESS_LOGO = '/images/Logo.png'
const BUSINESS_SOCIALS = [
  'https://www.facebook.com/ivy.cleans1/',
  'https://twitter.com/Ivycleans',
  'https://www.youtube.com/channel/UCZIsiCt4aoUbrzbPmpVwQGA',
  'https://www.instagram.com/ivy.cleans1/',
  'https://www.pinterest.com/ivycleans/',
  'https://www.tiktok.com/@ivy.cleans1',
]

// Everything here is rendered in code from the city's own fields; the model writes none of it.
type JsonLd = Record<string, unknown>

function telephone(c: CityContent): string {
  return c.phoneHref.replace(/^tel:\s*/i, '')
}

export function businessId(c: CityContent): string {
  const origin = cityOrigin(c)
  return origin ? `${origin}/#business` : BUSINESS_ID
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Split a stored "street, City, ST ZIP" line so streetAddress is not repeated in locality/region. */
export function postalAddress(c: Pick<CityContent, 'city' | 'state'>, address: string): JsonLd {
  const node: JsonLd = {
    '@type': 'PostalAddress',
    streetAddress: address,
    addressLocality: c.city,
    addressRegion: c.state,
    addressCountry: 'US',
  }
  const suffix = new RegExp(
    `(?:,\\s*|\\s+)${escapeRegExp(c.city)},\\s*${escapeRegExp(c.state)}(?:\\s+(\\d{5}(?:-\\d{4})?))?\\s*$`,
    'i',
  )
  const match = suffix.exec(address)
  if (!match) return node
  const street = address.slice(0, match.index).replace(/,\s*$/, '').trim()
  if (street) node.streetAddress = street
  if (match[1]) node.postalCode = match[1]
  return node
}

// Google embed pb strings store longitude as !2d and latitude as !3d.
function geoFromMaps(c: CityContent): { latitude: number; longitude: number } | undefined {
  const src = c.maps.home ?? c.maps.front ?? ''
  const match = /!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/.exec(src)
  if (!match) return undefined
  return { longitude: Number(match[1]), latitude: Number(match[2]) }
}

function localityAddress(c: Pick<CityContent, 'city' | 'state'>): JsonLd {
  return {
    '@type': 'PostalAddress',
    addressLocality: c.city,
    addressRegion: c.state,
    addressCountry: 'US',
  }
}

function areaServed(c: CityContent): JsonLd[] {
  const origin = cityOrigin(c)
  const city: JsonLd = { '@type': 'City', name: c.city }
  if (origin) city.url = origin
  return [
    city,
    ...c.research.suburbs.map((s) => {
      const place: JsonLd = { '@type': 'Place', name: s.name }
      const url = origin ? absoluteHref(c, `/${s.slug}`) : undefined
      if (url && c.hasSuburbPages) place.url = url
      return place
    }),
  ]
}

/** LocalBusiness for every city. A service-area business with no street still gets a locality-only address. */
export function localBusinessJsonLd(c: CityContent): JsonLd {
  const street = realAddress(c.address)
  const origin = cityOrigin(c)
  const node: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': businessId(c),
    name: 'Ivy Cleans',
    telephone: telephone(c),
    email: BUSINESS_EMAIL,
    address: street ? postalAddress(c, street) : localityAddress(c),
    areaServed: areaServed(c),
  }
  if (origin) {
    node.url = origin
    node.logo = absoluteHref(c, BUSINESS_LOGO)
  }
  const geo = geoFromMaps(c)
  if (geo) node.geo = { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude }
  node.openingHoursSpecification = [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '08:00',
      closes: '17:00',
    },
  ]
  if (c.ops?.servingSince) node.foundingDate = c.ops.servingSince
  const profiles = c.ops?.profiles?.map((p) => p.url) ?? []
  node.sameAs = profiles.length > 0 ? profiles : BUSINESS_SOCIALS
  if (c.ops?.photos?.length) node.image = c.ops.photos.map((p) => absoluteHref(c, p.path))
  else if (origin) node.image = [absoluteHref(c, BUSINESS_LOGO)]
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

/** One service page's Service node. Always points at the city's LocalBusiness node. */
export function serviceJsonLd(c: CityContent, entry: Pick<ServiceEntry, 'name'>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: entry.name,
    serviceType: entry.name,
    areaServed: { '@type': 'City', name: c.city },
    provider: { '@id': businessId(c) },
  }
}

/** Homepage VideoObject for the shared Ivy Cleans intro video. Minneapolis keeps the clone embed and no VideoObject. */
export function introVideoJsonLd(c: CityContent): JsonLd | null {
  if (isMinneapolis(c)) return null
  const origin = cityOrigin(c)
  const node: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: INTRO_VIDEO_TITLE,
    description: INTRO_VIDEO_DESCRIPTION,
    thumbnailUrl: INTRO_VIDEO_THUMBNAIL,
    uploadDate: INTRO_VIDEO_UPLOAD_DATE,
    duration: INTRO_VIDEO_DURATION,
    embedUrl: INTRO_VIDEO_EMBED_URL,
    contentUrl: INTRO_VIDEO_WATCH_URL,
  }
  if (origin) node.url = origin
  return node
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

export function blogPostingJsonLd(c: CityContent, post: BlogPostRecord): JsonLd {
  const path = `/blog/${post.slug}`
  const url = cityOrigin(c) ? absoluteHref(c, path) : path
  const node: JsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.metaDescription ?? post.excerpt,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { '@type': 'Organization', name: 'Ivy Cleans' },
    publisher: {
      '@type': 'Organization',
      name: 'Ivy Cleans',
      ...(cityOrigin(c) ? { logo: { '@type': 'ImageObject', url: absoluteHref(c, BUSINESS_LOGO) } } : {}),
    },
    mainEntityOfPage: url,
    url,
  }
  if (post.imageUrl) node.image = post.imageUrl
  return node
}
