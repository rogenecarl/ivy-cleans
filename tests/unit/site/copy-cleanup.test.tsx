import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { cityBits, getCity } from '@/server/content/store'
import { deepCleaningData } from '@/site/data/deep-cleaning'
import { moveOutData } from '@/site/data/move-out'
import { suburbData } from '@/site/data/suburb'
import { SERVICE_SLUGS, serviceBySlug } from '@/site/data/services/registry'
import Values from '@/site/components/Values'
import { BANNED_PHRASES } from '@/server/content/quality'

const orlando = await getCity('orlando')
const minneapolis = await getCity('minneapolis')

const FILLER = [
  'turn into a landlord',
  'look no further',
  'to be brief',
  'our experience. our dedication',
  'ivycleans offers the highest quality',
  'not contractors',
  'own crew, not contractors',
]

function blob(value: unknown): string {
  return JSON.stringify(value).toLowerCase()
}

describe('service, suburb, and values copy cleanup', () => {
  it('keeps suburb closing CTAs on the suburb name for Orlando and Minneapolis', () => {
    for (const city of [orlando, minneapolis]) {
      for (const suburb of city.research.suburbs) {
        const data = suburbData(city, suburb)
        expect(data.closing.heading).toBe(`Ready to book in ${suburb.name}?`)
        expect(data.closing.paragraph).toBe(`Contact us today to book house cleaning in ${suburb.name}.`)
        expect(data.closing.paragraph).not.toBe(`Contact us today to book house cleaning in ${city.city}.`)
      }
    }
  })

  it('drops garbled landlord copy and banned filler from deep cleaning and move-out', () => {
    for (const city of [orlando, minneapolis]) {
      const deep = blob(deepCleaningData(city))
      const move = blob(moveOutData(city))
      for (const phrase of FILLER) {
        expect(deep, city.city).not.toContain(phrase)
        expect(move, city.city).not.toContain(phrase)
      }
      expect(deep).not.toMatch(/[—–]/)
      expect(move).not.toMatch(/[—–]/)
      for (const phrase of BANNED_PHRASES) {
        expect(deep, `${city.city} deep`).not.toContain(phrase)
        expect(move, `${city.city} move`).not.toContain(phrase)
      }
    }
  })

  it('keeps Orlando service pages residential', () => {
    const pages = [
      blob(deepCleaningData(orlando)),
      blob(moveOutData(orlando)),
      ...SERVICE_SLUGS.filter((slug) => slug !== 'move-in-move-out-cleaning').map((slug) => {
        const entry = serviceBySlug(slug)!
        return entry.kind === 'template' ? blob(entry.content(orlando)) : ''
      }),
    ]
    for (const page of pages) {
      expect(page).not.toMatch(/commercial|janitorial|offices|office cleaning|office upkeep/)
    }
  })

  it('rewrites the shared values block without puffery or em dashes', () => {
    for (const city of [orlando, minneapolis]) {
      const html = renderToStaticMarkup(<Values bits={cityBits(city)} />).toLowerCase()
      expect(html).toContain(`ivy cleans cleans homes in ${city.city.toLowerCase()}`)
      expect(html).not.toContain('highest quality')
      expect(html).not.toContain('only company')
      expect(html).not.toMatch(/[—–]/)
    }
  })

  it('describes the About crew as a vetted local cleaning team', async () => {
    const { readFile } = await import('fs/promises')
    const source = await readFile('src/app/(sites)/[city]/(inner)/about/page.tsx', 'utf8')
    expect(source).toContain('The people who clean your home are a vetted local cleaning team.')
    expect(source).not.toContain('not contractors')
    expect(source).not.toContain('our own crew')
  })
})
