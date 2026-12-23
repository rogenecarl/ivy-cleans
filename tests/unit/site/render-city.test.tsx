/*
 * The new-city rendering behaviours, exercised against BOTH shipped city
 * documents: Minneapolis (live, 24 suburbs, real suburb pages) and Testville
 * (the draft fixture: 3 suburbs, no maps).
 *
 * Plan 5 Task 2 flipped Testville's own `hasSuburbPages` to true (every draft
 * city gets real suburb pages now — see finalizeDraft in src/server/content/drafts.ts),
 * so the "no-suburb-pages, names render unlinked" scenario below passes
 * `hasSuburbPages={false}` as a literal rather than reading it off the
 * fixture — it tests the FALSE branch of ServiceArea/Locations using
 * Testville's area/copy data, independent of what Testville's real flag is.
 * A second pair of tests exercises Testville's actual (true) flag: a
 * non-Minneapolis draft city with real, `/testville/`-prefixed suburb links.
 *
 * These are server components with no client-only hooks, so
 * renderToStaticMarkup in plain node is enough — no jsdom, no Next runtime.
 */
import { SERVICE_SLUGS } from '@/site/data/services/registry'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ServiceArea from '@/site/components/ServiceArea'
import Reviews, { MIN_REVIEWS, reviewDate } from '@/site/components/Reviews'
import Locations from '@/site/components/home/Locations'
import { areasData } from '@/site/data/areas'
import { homeData } from '@/site/data/home'
import { siteData } from '@/site/data/site'
import { cityBits, getCity } from '@/server/content/store'
import { loadCityFixture } from '../../fixtures/cities/load'

const minneapolis = await getCity('minneapolis')
const testville = await loadCityFixture('testville')

const countAnchors = (html: string) => html.match(/<a[\s>]/g)?.length ?? 0

describe('ServiceArea', () => {
  it('renders a no-suburb-pages city unlinked, with every name', () => {
    const html = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(testville).areas}
        bits={cityBits(testville)}
        mapSrc={testville.maps.front}
        hasSuburbPages={false}
      />,
    )
    expect(countAnchors(html)).toBe(0)
    expect(html).toContain('North Testburg')
    expect(html).toContain('Faketon')
    expect(html).toContain('Mockville')
    // maps.front is null for the fixture: no broken embed, no iframe at all.
    expect(html).not.toContain('<iframe')
  })

  it('renders a suburb-pages draft city linked, with the preview prefix', () => {
    const html = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(testville).areas}
        bits={cityBits(testville)}
        mapSrc={testville.maps.front}
        hasSuburbPages={testville.hasSuburbPages}
      />,
    )
    expect(testville.hasSuburbPages).toBe(true)
    expect(countAnchors(html)).toBe(3)
    expect(html.match(/<a\b[^>]*\bhref="([^"]+)"/)?.[1]).toBe(
      '/testville/house-cleaning-north-testburg',
    )
  })

  it('renders Minneapolis exactly as before: 24 links, live slugs, grid-rows-12', () => {
    const html = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(minneapolis).areas}
        bits={cityBits(minneapolis)}
        mapSrc={minneapolis.maps.front}
        hasSuburbPages={minneapolis.hasSuburbPages}
      />,
    )
    expect(countAnchors(html)).toBe(24)
    expect(html.match(/<a\b[^>]*\bhref="([^"]+)"/)?.[1]).toBe('/house-cleaning-apple-valley')
    // The literal class must survive (Tailwind extracts it statically) and the
    // 24-entry case must emit NO inline style attribute on the <ul>.
    expect(html).toContain('grid-rows-12')
    expect(html).not.toContain('gridTemplateRows')
    expect(html).not.toContain('grid-template-rows')
  })

  it('derives the row count from the list length for a non-24 city', () => {
    const html = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(testville).areas}
        bits={cityBits(testville)}
        mapSrc={null}
        hasSuburbPages={false}
      />,
    )
    // 3 suburbs -> ceil(3/2) = 2 rows, expressed inline because the class is
    // pinned to Minneapolis's 12.
    expect(html).toContain('grid-template-rows:repeat(2, minmax(0, 1fr))')
  })
})

describe('Locations', () => {
  it('renders every name of a no-suburb-pages city, unlinked and undropped', () => {
    const { zips } = homeData(testville)
    const html = renderToStaticMarkup(
      <Locations
        areas={areasData(testville).areas}
        zips={zips}
        mapSrc={testville.maps.home}
        hasSuburbPages={false}
      />,
    )
    expect(countAnchors(html)).toBe(0)
    for (const s of testville.research.suburbs) expect(html).toContain(s.name)
  })

  it('links all 3 Testville names once its own hasSuburbPages is true', () => {
    const { zips } = homeData(testville)
    const html = renderToStaticMarkup(
      <Locations
        areas={areasData(testville).areas}
        zips={zips}
        mapSrc={testville.maps.home}
        hasSuburbPages={testville.hasSuburbPages}
      />,
    )
    expect(testville.hasSuburbPages).toBe(true)
    expect(countAnchors(html)).toBe(3)
    for (const s of testville.research.suburbs) expect(html).toContain(s.name)
  })

  it('keeps all 24 Minneapolis names linked, and lists every researched ZIP', () => {
    const { zips } = homeData(minneapolis)
    const html = renderToStaticMarkup(
      <Locations
        areas={areasData(minneapolis).areas}
        zips={zips}
        mapSrc={minneapolis.maps.home}
        hasSuburbPages={minneapolis.hasSuburbPages}
      />,
    )
    expect(countAnchors(html)).toBe(24)
    for (const s of minneapolis.research.suburbs) expect(html).toContain(s.name)
    for (const zip of zips) expect(html).toContain(zip)
  })

  it('omits the ZIP section entirely when there are no ZIPs', () => {
    const html = renderToStaticMarkup(
      <Locations
        areas={areasData(testville).areas}
        zips={[]}
        mapSrc={null}
        hasSuburbPages={false}
      />,
    )
    expect(html).not.toContain('ZIP codes we serve')
  })
})

describe('cityHref-built navigation', () => {
  it('prefixes a draft city’s nav with its preview key', () => {
    const { site, innerSite } = siteData(testville)
    expect(site.nav[0].href).toBe('/testville')
    expect(site.nav.every((n) => n.href === '/testville' || n.href.startsWith('/testville/'))).toBe(true)
    // the services dropdown must stay inside the draft city's preview tree too
    expect(site.serviceNav.every((n) => n.href.startsWith('/testville/services/'))).toBe(
      true,
    )
    expect(innerSite.footerLinks[0]).toEqual({ label: 'Home', href: '/testville' })
    expect(site.bookingUrl).toBe('/testville/book-now')
    expect(innerSite.bookUrl).toBe('/testville/book-now')

    /*
     * Every phone on a city's pages is THAT city's number.
     *
     * innerSite.phone / phoneHref were literal 612-482-5001 — a second
     * Minneapolis line, kept because "whether a new city gets one number or
     * two is an open question for the client". Orlando shipped with a
     * Minneapolis number on /orlando/home as a result. The question is
     * answered: one number per city.
     */
    expect(innerSite.phone).toBe(testville.phone)
    expect(innerSite.phoneHref).toBe(testville.phoneHref)
    expect(areasData(testville).areas[0].href).toBe(
      '/testville/house-cleaning-north-testburg',
    )
  })

  it('leaves a live city’s nav on its public paths', () => {
    const { site, innerSite } = siteData(minneapolis)
    expect(site.nav[0].href).toBe('/')
    expect(site.serviceNav.map((n) => n.href)).toEqual(
      SERVICE_SLUGS.map((slug) => `/services/${slug}`),
    )
    expect(innerSite.footerLinks[0]).toEqual({ label: 'Home', href: '/' })
    expect(site.bookingUrl).toBe('/book-now')
    expect(innerSite.bookUrl).toBe('/book-now')
    expect(areasData(minneapolis).areas[0].href).toBe('/house-cleaning-apple-valley')
  })
})

/*
 * The front-page reviews section reads the market's OWN reviews from the ops
 * block. It used to render a static snapshot of Minneapolis's Google widget —
 * nine named customers and a one-star — on every city's front page.
 */
describe('Reviews', () => {
  const three = [
    { quote: 'They got the grout white again.', firstName: 'Maria', area: 'Cinco Ranch', date: '2025-06' },
    { quote: 'On time, twice a month, for a year now.', firstName: 'Dan', area: 'Katy' },
    { quote: 'The lanai has never looked like this.', firstName: 'Priya', area: 'Sugar Land', date: 'last spring' },
  ]

  it('renders every quote, first name and area once there are three', () => {
    const html = renderToStaticMarkup(<Reviews reviews={three} />)
    for (const r of three) {
      expect(html).toContain(r.quote)
      expect(html).toContain(r.firstName)
      expect(html).toContain(r.area)
    }
    expect(html).toContain('What Our Satisfied Clients Are Saying')
  })

  it('renders nothing at all below three — not a thin section, not a fallback', () => {
    expect(MIN_REVIEWS).toBe(3)
    expect(renderToStaticMarkup(<Reviews reviews={[]} />)).toBe('')
    expect(renderToStaticMarkup(<Reviews reviews={three.slice(0, 2)} />)).toBe('')
  })

  it('carries no Google chrome and nothing of Minneapolis', () => {
    const html = renderToStaticMarkup(<Reviews reviews={three} />)
    // an ops review has no rating, avatar or profile link, so none may be invented
    expect(html).not.toMatch(/stars|Google|Based on|powered by|<img/i)
    expect(html).not.toContain('Minneapolis')
    expect(html).not.toContain('DO NOT')
  })

  it('formats a YYYY-MM date as a month name and leaves anything else verbatim', () => {
    expect(reviewDate('2025-06')).toBe('June 2025')
    expect(reviewDate('2024-12')).toBe('December 2024')
    expect(reviewDate('2025-13')).toBe('2025-13')
    expect(reviewDate('last spring')).toBe('last spring')
    const html = renderToStaticMarkup(<Reviews reviews={three} />)
    expect(html).toContain('June 2025')
    expect(html).toContain('last spring')
  })

  it('a city with no ops reviews has no reviews section', () => {
    expect(renderToStaticMarkup(<Reviews reviews={[]} />)).toBe('')
  })

  it('Minneapolis shows its own five Google reviews, entered as ops facts', () => {
    const html = renderToStaticMarkup(<Reviews reviews={minneapolis.ops?.reviews ?? []} />)
    expect(html).toContain('What Our Satisfied Clients Are Saying')
    expect(html).toContain('The house is spotless and never looked better.')
    expect(html).toContain('Thomas')
  })
})
