import { describe, expect, it } from 'vitest'
import { canonicalFor, cityRobots, pageMetadata } from '@/site/data/seo'
import { isPreviewHost } from '@/server/content/resolve-rewrite'
import { getCity } from '@/server/content/store'
import { csMeta } from '@/site/data/cleaning-services'
import { contactData } from '@/site/data/contact'
import { faqPageMeta } from '@/site/data/faq-page'
import { bookData } from '@/site/data/book'
import { blogMeta } from '@/site/data/blog'
import { frontPageMeta } from '@/site/data/meta'
import { siteData } from '@/site/data/site'

const noindex = { robots: { index: false, follow: false } }

describe('cityRobots', () => {
  it('keeps a draft out of the index', () => {
    expect(cityRobots({ city: 'Houston', status: 'draft' })).toEqual(noindex)
  })

  it('keeps a live city with no domain out of the index: it exists only at /<key>', () => {
    expect(cityRobots({ city: 'Houston', status: 'live' })).toEqual(noindex)
  })

  it('indexes a live city on its own domain', () => {
    expect(cityRobots({ city: 'Houston', status: 'live', domain: 'ivycleanshouston.com' })).toEqual({})
  })

  it('indexes the default city, which has the operator host instead of a domain', () => {
    expect(cityRobots({ city: 'Minneapolis', status: 'live' })).toEqual({})
  })
})

describe('canonicalFor', () => {
  const live = { status: 'live', domain: 'ivycleanshouston.com' } as const

  it("points every page at the city's own domain", () => {
    expect(canonicalFor(live, '/contact')).toEqual({ alternates: { canonical: 'https://ivycleanshouston.com/contact' } })
  })

  it('points the front page at the bare domain', () => {
    expect(canonicalFor(live, '/')).toEqual({ alternates: { canonical: 'https://ivycleanshouston.com' } })
  })

  it('keeps a paginated blog path on the canonical host', () => {
    expect(canonicalFor(live, '/blog?page=2')).toEqual({
      alternates: { canonical: 'https://ivycleanshouston.com/blog?page=2' },
    })
  })

  it('claims nothing for a draft or a city with no domain', () => {
    expect(canonicalFor({ status: 'draft', domain: 'ivycleanshouston.com' }, '/contact')).toEqual({})
    expect(canonicalFor({ status: 'live' }, '/contact')).toEqual({})
  })
})

describe('pageMetadata', () => {
  const live = { status: 'live', domain: 'www.ivycleansorlando.com' } as const

  it('emits Open Graph and Twitter tags with absolute tenant URLs', () => {
    const meta = pageMetadata(live, '/faq', {
      title: 'House Cleaning FAQ | Ivy Cleans Orlando, FL',
      description: 'Answers about booking.',
    })
    expect(meta.alternates).toEqual({ canonical: 'https://www.ivycleansorlando.com/faq' })
    expect(meta.openGraph).toMatchObject({
      title: 'House Cleaning FAQ | Ivy Cleans Orlando, FL',
      description: 'Answers about booking.',
      url: 'https://www.ivycleansorlando.com/faq',
      type: 'website',
      siteName: 'Ivy Cleans',
    })
    expect(meta.openGraph?.images).toEqual([{ url: 'https://www.ivycleansorlando.com/images/Logo.png', alt: 'Ivy Cleans' }])
    expect(meta.twitter).toMatchObject({
      card: 'summary',
      title: 'House Cleaning FAQ | Ivy Cleans Orlando, FL',
      images: ['https://www.ivycleansorlando.com/images/Logo.png'],
    })
  })

  it('uses the front-page origin with no trailing path', () => {
    expect(pageMetadata(live, '/', { title: 'Home' }).openGraph).toMatchObject({
      url: 'https://www.ivycleansorlando.com',
    })
  })

  it('omits social tags when the city has no canonical domain', () => {
    const meta = pageMetadata({ status: 'draft', domain: 'www.ivycleansorlando.com' }, '/faq', { title: 'FAQ' })
    expect(meta.openGraph).toBeUndefined()
    expect(meta.twitter).toBeUndefined()
    expect(meta.alternates).toBeUndefined()
  })
})

describe('isPreviewHost', () => {
  it('is true for the vercel.app host and preview deployments', () => {
    expect(isPreviewHost('ivycleans.vercel.app')).toBe(true)
    expect(isPreviewHost('ivy-cleans-git-dev-team.vercel.app:443')).toBe(true)
  })

  it('is false for a real domain and for localhost', () => {
    expect(isPreviewHost('ivycleans.com')).toBe(false)
    expect(isPreviewHost('notvercel.app')).toBe(false)
    expect(isPreviewHost('localhost:3000')).toBe(false)
  })
})

const c = await getCity('minneapolis')

describe('inner page titles name the city', () => {
  const metas = {
    'cleaning-services': csMeta(c),
    contact: contactData(c).contactMeta,
    faq: faqPageMeta(c),
    'book-now': bookData(c).bookNowMeta,
    blog: blogMeta(c),
  }

  for (const [page, meta] of Object.entries(metas)) {
    it(`${page}: title and description carry "Minneapolis, MN"`, () => {
      expect(meta.title).toContain('Minneapolis, MN')
      expect(meta.title).toContain('Ivy Cleans')
      expect(meta.description).toContain('Minneapolis, MN')
      expect(meta.description.length).toBeLessThanOrEqual(155)
    })
  }

  it('gives every page a different title', () => {
    const titles = [...Object.values(metas).map((m) => m.title), frontPageMeta(c).title]
    expect(new Set(titles).size).toBe(titles.length)
  })
})

describe('internal Home links', () => {
  it('points header and footer Home at the city root, never /home', () => {
    const { site, innerSite } = siteData(c)
    expect(site.nav.find((item) => item.label === 'Home')?.href).toBe('/')
    expect(innerSite.footerLinks.find((item) => item.label === 'Home')?.href).toBe('/')
    const hrefs = [...site.nav, ...innerSite.footerLinks, ...innerSite.companyLinks].map((item) => item.href)
    expect(hrefs.some((href) => href === '/home' || href.endsWith('/home'))).toBe(false)
  })
})
