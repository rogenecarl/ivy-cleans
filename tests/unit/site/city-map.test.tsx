import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { cityBits, getCity } from '@/server/content/store'
import { mapSrc, mapTitle } from '@/site/data/maps'
import { contactData } from '@/site/data/contact'
import { areasData } from '@/site/data/areas'
import ServiceArea from '@/site/components/ServiceArea'
import ContactMap from '@/site/components/contact/ContactMap'
import ContactInfo from '@/site/components/contact/ContactInfo'
import type { CityContent } from '@/server/content/types'

const orlando = await getCity('orlando')
const frisco = await getCity('frisco')
const austin = await getCity('austin')
const minneapolis = await getCity('minneapolis')

function cityEmbed(c: Pick<CityContent, 'city' | 'state'>): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(`${c.city}, ${c.state}`)}&z=11&output=embed`
}

function htmlEmbed(src: string): string {
  return src.replaceAll('&', '&amp;')
}

function renderHome(c: CityContent): string {
  return renderToStaticMarkup(
    <ServiceArea
      areas={areasData(c).areas}
      bits={cityBits(c)}
      mapSrc={mapSrc(c, 'front')}
      mapTitle={mapTitle(c, 'Ivy Cleans 5821')}
      hasSuburbPages={c.hasSuburbPages}
    />,
  )
}

function renderContact(c: CityContent): string {
  const contact = contactData(c)
  return renderToStaticMarkup(
    <>
      <ContactMap contactMap={contact.contactMap} />
      <ContactInfo contactInfo={contact.contactInfo} />
    </>,
  )
}

describe('service-area city maps', () => {
  it.each([
    ['orlando', orlando, ['Robinson', '32801']],
    ['frisco', frisco, []],
    ['austin', austin, ['staffed office', 'We are a service-area']],
  ] as const)('embeds %s from city and state on the homepage and contact page', (_key, city, leaks) => {
    const src = cityEmbed(city)
    expect(mapSrc(city, 'front')).toBe(src)
    expect(mapSrc(city, 'home')).toBe(src)
    expect(mapSrc(city, 'contact')).toBe(src)
    expect(mapTitle(city, 'Ivy Cleans 5821')).toBe(`Map of ${city.city}, ${city.state}`)
    expect(src).not.toContain(city.address)

    const home = renderHome(city)
    expect(home).toContain('<iframe')
    expect(home).toContain(htmlEmbed(src))
    expect(home).toContain(`title="Map of ${city.city}, ${city.state}"`)
    expect(home).toContain('loading="lazy"')
    for (const leak of leaks) expect(home).not.toContain(leak)

    const contact = contactData(city)
    const contactHtml = renderContact(city)
    expect(contact.contactMap.src).toBe(src)
    expect(contact.contactMap.title).toBe(`Map of ${city.city}, ${city.state}`)
    expect(contact.contactInfo.address).toBeUndefined()
    expect(contactHtml).toContain('<iframe')
    expect(contactHtml).toContain(htmlEmbed(src))
    expect(contactHtml).toContain(`title="Map of ${city.city}, ${city.state}"`)
    expect(contactHtml).toContain('loading="lazy"')
    for (const leak of leaks) expect(contactHtml).not.toContain(leak)
  })

  it('lets ops.cityMap false hide the default city map', () => {
    const hidden = { ...frisco, ops: { ...frisco.ops, cityMap: false } }
    expect(mapSrc(hidden, 'front')).toBeNull()
    expect(mapSrc(hidden, 'contact')).toBeNull()
  })

  it('keeps Minneapolis on its stored address embeds', () => {
    expect(mapSrc(minneapolis, 'front')).toBe(minneapolis.maps.front)
    expect(mapSrc(minneapolis, 'home')).toBe(minneapolis.maps.home)
    expect(mapSrc(minneapolis, 'contact')).toBe(minneapolis.maps.contact)
    expect(mapTitle(minneapolis, 'Ivy Cleans 5821')).toBe('Ivy Cleans 5821')
  })
})
