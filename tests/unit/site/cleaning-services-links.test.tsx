import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ServiceLinks from '@/site/components/cleaning-services/ServiceLinks'
import { csServiceLinks } from '@/site/data/cleaning-services'
import { SERVICE_SLUGS } from '@/site/data/services/registry'
import { getCity } from '@/server/content/store'
import { loadCityFixture } from '../../fixtures/cities/load'

const minneapolis = await getCity('minneapolis')
const orlando = await getCity('orlando')
const houston = await getCity('houston')
const testville = await loadCityFixture('testville')

describe('/cleaning-services body links', () => {
  it('lists all seven service pages for a live city', () => {
    for (const city of [minneapolis, orlando]) {
      const html = renderToStaticMarkup(<ServiceLinks c={city} />)
      expect(csServiceLinks(city).map((l) => l.href)).toEqual(SERVICE_SLUGS.map((slug) => `/services/${slug}`))
      for (const slug of SERVICE_SLUGS) {
        expect(html).toContain(`href="/services/${slug}"`)
      }
    }
  })

  it('keeps draft-city links inside the preview prefix', () => {
    for (const c of [houston, testville]) {
      const prefix = `/${c.city.toLowerCase()}`
      const html = renderToStaticMarkup(<ServiceLinks c={c} />)
      for (const slug of SERVICE_SLUGS) {
        expect(html).toContain(`href="${prefix}/services/${slug}"`)
      }
    }
  })
})
