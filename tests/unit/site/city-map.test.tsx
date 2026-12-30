import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { cityBits, getCity } from '@/server/content/store'
import { mapSrc, mapTitle } from '@/site/data/maps'
import { contactData } from '@/site/data/contact'
import { areasData } from '@/site/data/areas'
import ServiceArea from '@/site/components/ServiceArea'
import ContactMap from '@/site/components/contact/ContactMap'
import ContactInfo from '@/site/components/contact/ContactInfo'

const orlando = await getCity('orlando')
const frisco = await getCity('frisco')

const CITY_EMBED = 'https://www.google.com/maps?q=Orlando%2C%20FL&z=11&output=embed'
const CITY_EMBED_HTML = CITY_EMBED.replaceAll('&', '&amp;')

describe('Orlando city-level map', () => {
  it('opts in with ops.cityMap and embeds Orlando, FL at city zoom', () => {
    expect(orlando.ops?.cityMap).toBe(true)
    expect(orlando.ops?.serviceAreaBusiness).toBe(true)
    expect(orlando.address).toBe('Orlando, FL')
    expect(orlando.contactAddress).toBeUndefined()
    expect(mapSrc(orlando, 'front')).toBe(CITY_EMBED)
    expect(mapSrc(orlando, 'home')).toBe(CITY_EMBED)
    expect(mapSrc(orlando, 'contact')).toBe(CITY_EMBED)
    expect(mapTitle(orlando, 'Ivy Cleans 5821')).toBe('Map of Orlando, FL')
  })

  it('renders the city map on the homepage areas block and the contact page, with no street address', () => {
    const home = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(orlando).areas}
        bits={cityBits(orlando)}
        mapSrc={mapSrc(orlando, 'front')}
        mapTitle={mapTitle(orlando, 'Ivy Cleans 5821')}
        hasSuburbPages={orlando.hasSuburbPages}
      />,
    )
    expect(home).toContain('<iframe')
    expect(home).toContain(CITY_EMBED_HTML)
    expect(home).toContain('title="Map of Orlando, FL"')
    expect(home).toContain('loading="lazy"')
    expect(home).not.toContain('Robinson')
    expect(home).not.toContain('32801')

    const contact = contactData(orlando)
    const contactHtml = renderToStaticMarkup(
      <>
        <ContactMap contactMap={contact.contactMap} />
        <ContactInfo contactInfo={contact.contactInfo} />
      </>,
    )
    expect(contact.contactMap.src).toBe(CITY_EMBED)
    expect(contact.contactMap.title).toBe('Map of Orlando, FL')
    expect(contact.contactInfo.address).toBeUndefined()
    expect(contactHtml).toContain('<iframe')
    expect(contactHtml).toContain(CITY_EMBED_HTML)
    expect(contactHtml).toContain('title="Map of Orlando, FL"')
    expect(contactHtml).toContain('loading="lazy"')
    expect(contactHtml).not.toContain('Robinson')
    expect(contactHtml).not.toContain('32801')
  })

  it('leaves other service-area cities without a map', () => {
    expect(frisco.ops?.serviceAreaBusiness).toBe(true)
    expect(frisco.ops?.cityMap).toBeUndefined()
    expect(mapSrc(frisco, 'front')).toBeNull()
    expect(mapSrc(frisco, 'home')).toBeNull()
    expect(mapSrc(frisco, 'contact')).toBeNull()

    const html = renderToStaticMarkup(
      <ServiceArea
        areas={areasData(frisco).areas}
        bits={cityBits(frisco)}
        mapSrc={mapSrc(frisco, 'front')}
        hasSuburbPages={frisco.hasSuburbPages}
      />,
    )
    expect(html).not.toContain('<iframe')
    expect(contactData(frisco).contactMap.src).toBe('')
  })
})
