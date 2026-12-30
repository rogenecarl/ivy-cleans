import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { cityHref } from '@/server/content/interpolate'
import { sitePaths } from '@/site/data/routes'
import { sitemapPaths } from '@/app/sitemap'
import { siteData } from '@/site/data/site'
import { areasWeServeData } from '@/site/data/areas-we-serve'
import { cityGuide } from '@/site/data/cleaning-tips'
import { suburbSlots } from '@/server/content/slots'
import { breadcrumbs } from '@/site/data/breadcrumbs'
import { linkGraph } from '@/site/data/link-graph'

const orlando = await getCity('orlando')
const minneapolis = await getCity('minneapolis')
const austin = await getCity('austin')

describe('Orlando suburbs', () => {
  it('includes Winter Garden and Oviedo with the same three generated slots as the other areas', () => {
    const slugs = orlando.research.suburbs.map((s) => s.slug)
    expect(slugs).toContain('winter-garden')
    expect(slugs).toContain('oviedo')
    expect(orlando.research.suburbs).toHaveLength(16)
    for (const slug of ['winter-garden', 'oviedo']) {
      for (const slot of suburbSlots(slug)) {
        expect(typeof orlando.sections[slot], slot).toBe('string')
        expect(String(orlando.sections[slot]).length).toBeGreaterThan(80)
      }
      expect(sitePaths(orlando)).toContain(`/${slug}`)
      expect(sitemapPaths(orlando)).toContain(`/${slug}`)
    }
  })
})

describe('areas we serve hub', () => {
  it('is published for every city with suburb pages, including Minneapolis', () => {
    for (const city of [orlando, minneapolis]) {
      expect(sitePaths(city)).toContain('/areas-we-serve')
      expect(sitemapPaths(city)).toContain('/areas-we-serve')
      expect(siteData(city).site.nav.map((l) => l.href)).toContain(cityHref(city, '/areas-we-serve'))
      expect(siteData(city).innerSite.footerLinks.map((l) => l.href)).toContain(cityHref(city, '/areas-we-serve'))
    }
  })

  it('lists every Orlando area, including the two new suburbs, and stays within the title budget', () => {
    const data = areasWeServeData(orlando)
    expect(data.meta.title.length).toBeLessThanOrEqual(60)
    expect(data.areas.map((a) => a.name)).toEqual(orlando.research.suburbs.map((s) => s.name))
    expect(data.areas.some((a) => a.href === cityHref(orlando, '/winter-garden'))).toBe(true)
    expect(data.areas.some((a) => a.href === cityHref(orlando, '/oviedo'))).toBe(true)
    const drPhillips = data.areas.find((a) => a.name === 'Dr. Phillips')
    expect(drPhillips?.summary).toContain('Dr. Phillips')
    const graph = linkGraph(orlando)
    expect(graph.problems).toEqual([])
    expect(graph.crumbs.get('/areas-we-serve')).toBe(2)
    expect(graph.edges.get('/areas-we-serve')?.has('/cleaning-services')).toBe(true)
    expect(graph.edges.get('/areas-we-serve')?.has('/book-now')).toBe(true)
  })

  it('points area breadcrumbs at the hub', () => {
    const trail = breadcrumbs(orlando, { kind: 'area', name: 'Winter Garden', slug: 'winter-garden' })
    expect(trail[1].href).toBe(cityHref(orlando, '/areas-we-serve'))
  })
})

describe('Orlando climate guide', () => {
  it('exists for Orlando and Austin, and is linked from the blog and the sitemap', () => {
    const guide = cityGuide(orlando)
    expect(guide).not.toBeNull()
    expect(guide!.meta.title.length).toBeLessThanOrEqual(60)
    expect(cityGuide(minneapolis)).toBeNull()
    expect(cityGuide(austin)).not.toBeNull()
    expect(sitePaths(orlando)).toContain('/cleaning-tips')
    expect(sitemapPaths(orlando)).toContain('/cleaning-tips')
    expect(sitePaths(austin)).toContain('/cleaning-tips')
    expect(sitePaths(minneapolis)).not.toContain('/cleaning-tips')
    expect(siteData(orlando).innerSite.footerLinks.map((l) => l.href)).toContain(cityHref(orlando, '/cleaning-tips'))
    const graph = linkGraph(orlando)
    expect(graph.edges.get('/blog')?.has('/cleaning-tips')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/services/deep-cleaning')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/services/standard-cleaning')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/services/move-in-move-out-cleaning')).toBe(true)
    expect(graph.edges.get('/cleaning-tips')?.has('/book-now')).toBe(true)
  })

  it('does not mention commercial or office cleaning', () => {
    const guide = cityGuide(orlando)!
    const text = [guide.intro, ...guide.faqs.flatMap((f) => [f.q, f.a])].join(' ').toLowerCase()
    expect(text).not.toMatch(/commercial|office|janitorial/)
  })
})

describe('live non-Minneapolis cities carry area SEO and a guide', () => {
  it('stores areaSeo for every researched area on Austin and Orlando', () => {
    for (const city of [austin, orlando]) {
      expect(city.guide).toBeTruthy()
      for (const suburb of city.research.suburbs) {
        const seo = city.areaSeo?.[suburb.slug]
        expect(seo, suburb.slug).toBeTruthy()
        expect(seo!.title.toLowerCase()).toContain(city.city.toLowerCase())
        expect(seo!.h1.toLowerCase()).toContain(city.city.toLowerCase())
        expect(seo!.description.length).toBeGreaterThanOrEqual(135)
        expect(seo!.description.length).toBeLessThanOrEqual(155)
        expect(seo!.faqs).toHaveLength(4)
      }
    }
  })
})
