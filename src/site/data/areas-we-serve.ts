import type { CityContent } from '@/server/content/types'
import { cityHref } from '@/server/content/interpolate'
import { sOpt, suburbSlots } from '@/server/content/slots'
import { META_DESCRIPTION_MAX, firstSentence, metaDescription } from './meta'

export const AREAS_HUB_PATH = '/areas-we-serve'

export type AreaHubCard = {
  name: string
  href: string
  summary: string
}

export type AreasWeServeData = {
  meta: { title: string; description: string }
  h1: string
  intro: string
  areas: AreaHubCard[]
  servicesHref: string
  bookHref: string
}

export function areasHubReady(c: Pick<CityContent, 'hasSuburbPages'>): boolean {
  return c.hasSuburbPages
}

function areaSummary(c: CityContent, slug: string, housing: string): string {
  const intro = sOpt(c, suburbSlots(slug)[0])
  const source = intro ?? housing
  return metaDescription(firstSentence(source), 180)
}

export function areasWeServeData(c: CityContent): AreasWeServeData {
  const title = `Areas We Serve in ${c.city}, ${c.state} | Ivy Cleans`
  const description = metaDescription(
    `House cleaning across ${c.city}, ${c.state} and the neighborhoods we serve. Open an area page, compare services, or book a visit.`,
    META_DESCRIPTION_MAX,
  )
  return {
    meta: { title, description },
    h1: `Areas We Serve in ${c.city}, ${c.state}`,
    intro: `Ivy Cleans cleans homes across ${c.city} and the neighborhoods around it. Each area page covers the housing and local conditions our crews actually work with. Pick a neighborhood below, read what a visit covers on our cleaning services page, or book a time that suits you.`,
    areas: c.research.suburbs.map((suburb) => ({
      name: suburb.name,
      href: cityHref(c, `/${suburb.slug}`),
      summary: areaSummary(c, suburb.slug, suburb.housingCharacter),
    })),
    servicesHref: cityHref(c, '/cleaning-services'),
    bookHref: cityHref(c, '/book-now'),
  }
}
