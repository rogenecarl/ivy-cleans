// Area-page copy. hero/houseCleaning/benefits read the generated suburb.<slug>.intro/.homes/.local slots
// and fall back to the template when absent. Closing CTAs name the suburb, not the metro.

import type { CityContent, MarketPhoto, SlotLink, Suburb } from '@/server/content/types'
import { slotLinks } from '@/server/content/links'
import { cityHref, t } from '@/server/content/interpolate'
import { sOpt, suburbSlots } from '@/server/content/slots'
import { suburbMetaDescription } from './meta'
import { pickOtherServices } from './other-services'
import { serviceBySlug } from './services/registry'
import {
  fitTitle,
  isAlexandria,
  isBowie,
  isDownersGrove,
  isFrisco,
  isGoodyear,
  isMcKinney,
  isMinneapolis,
  isRioRancho,
  isRockwall,
  shortAreaName,
} from './clone-city'
import { alexandriaAreaSeo } from './alexandria-areas'
import { bowieAreaSeo } from './bowie-areas'
import { downersGroveAreaSeo } from './downers-grove-areas'
import { friscoAreaSeo } from './frisco-areas'
import { goodyearAreaSeo } from './goodyear-areas'
import { mckinneyAreaSeo } from './mckinney-areas'
import { rioRanchoAreaSeo } from './rio-rancho-areas'
import { rockwallAreaSeo } from './rockwall-areas'

type LocalAreaSeo = { titleLead: string; h1Place?: string; description: string; faqs: Faq[] }

function localAreaSeo(c: CityContent, slug: string): LocalAreaSeo | undefined {
  if (isAlexandria(c)) return alexandriaAreaSeo(slug)
  if (isBowie(c)) return bowieAreaSeo(slug)
  if (isFrisco(c)) return friscoAreaSeo(slug)
  if (isDownersGrove(c)) return downersGroveAreaSeo(slug)
  if (isRioRancho(c)) return rioRanchoAreaSeo(slug)
  if (isMcKinney(c)) return mckinneyAreaSeo(slug)
  if (isGoodyear(c)) return goodyearAreaSeo(slug)
  if (isRockwall(c)) return rockwallAreaSeo(slug)
  return undefined
}
import type { Faq } from './faqs'

export type SuburbRef = { name: string; slug: string }

export type SuburbData = {
  suburbMeta: { title: string; description: string }
  hero: { titleLines: [string, string]; paragraphs: string[]; links: SlotLink[]; ctaLabel: string }
  houseCleaning: { heading: string; paragraph: string; links: SlotLink[] }
  benefits: { heading: string; paragraphs: string[]; links: SlotLink[] }
  otherServices: { heading: string; intro: string; links: { label: string; href: string }[] }
  nearby: { heading: string; links: { label: string; href: string }[] }
  workInAction: { heading: string; images: MarketPhoto[] }
  closing: { heading: string; paragraph: string; ctaLabel: string }
  faqs: Faq[]
}

const CTA_LABEL = 'Set an appointment 👈' // dump lines 21, 34, 42

const APARTMENT_ANCHORS = [
  (n: string) => `Apartment cleaning in ${n}`,
  (n: string) => `Condo cleaning for ${n} homes`,
  (n: string) => `Apartment and condo cleaning in ${n}`,
]
const AIRBNB_ANCHORS = [
  (n: string) => `Airbnb cleaning in ${n}`,
  (n: string) => `Short-term rental cleaning in ${n}`,
  (n: string) => `Vacation rental cleaning in ${n}`,
]
const PACKAGE_ANCHORS = [
  (n: string) => `Compare ${n} cleaning packages`,
  (n: string) => `House cleaning packages for ${n}`,
  (n: string) => `${n} cleaning packages`,
]
const PRELISTING_ANCHORS = [
  (n: string) => `Pre-listing cleaning in ${n}`,
  (n: string) => `Listing prep cleaning for ${n} homes`,
  (n: string) => `Real estate cleaning in ${n}`,
]

function areaIndex(c: CityContent, slug: string): number {
  const i = c.research.suburbs.findIndex((s) => s.slug === slug)
  return i < 0 ? 0 : i
}

/** Extra body links so apartment, Airbnb, and packages pages clear 3 contextual inbound links. */
export function areaMoneyLinks(c: CityContent, name: string, slug: string): { label: string; href: string }[] {
  const short = shortAreaName(name)
  const i = areaIndex(c, slug)
  return [
    { label: APARTMENT_ANCHORS[i % APARTMENT_ANCHORS.length](short), href: cityHref(c, '/services/apartment-cleaning') },
    { label: AIRBNB_ANCHORS[i % AIRBNB_ANCHORS.length](short), href: cityHref(c, '/services/airbnb-cleaning') },
    { label: PACKAGE_ANCHORS[i % PACKAGE_ANCHORS.length](short), href: cityHref(c, '/cleaning-services') },
    { label: PRELISTING_ANCHORS[i % PRELISTING_ANCHORS.length](short), href: cityHref(c, '/services/pre-listing-cleaning') },
  ]
}

function uniqueAreaLinks(links: { label: string; href: string }[]): { label: string; href: string }[] {
  const seen = new Set<string>()
  return links.filter((link) => {
    if (seen.has(link.href)) return false
    seen.add(link.href)
    return true
  })
}

function suburbTitle(c: CityContent, name: string, slug: string): string {
  if (isMinneapolis(c)) return `House Cleaning Service in ${name}, ${c.state} | Ivy Cleans`
  const local = localAreaSeo(c, slug)
  if (local) return fitTitle(local.titleLead)
  return fitTitle(`House Cleaning in ${shortAreaName(name)}, ${c.state}`)
}

function suburbH1(c: CityContent, name: string, slug: string): [string, string] {
  if (isMinneapolis(c)) return ['House Cleaning in', `${name}, ${c.state}`]
  if (isAlexandria(c)) return ['House Cleaning in', `${shortAreaName(name)} Alexandria`]
  const local = localAreaSeo(c, slug)
  if (local?.h1Place) return ['House Cleaning in', local.h1Place]
  return ['House Cleaning in', `${shortAreaName(name)}, ${c.state}`]
}

// the homes copy describes housing, not the service, so the snippet sells house cleaning in that suburb
function areaHook(c: CityContent, slug: string): string | undefined {
  const suburb = c.research.suburbs.find((s) => s.slug === slug)
  const hook = suburb?.conditions.find((item) => item.copySafe)?.condition
  if (!hook) return undefined
  return hook.length <= 42 ? hook.charAt(0).toLowerCase() + hook.slice(1) : undefined
}

export function suburbData(c: CityContent, suburb: SuburbRef): SuburbData {
  const { name } = suburb
  const short = shortAreaName(name)
  const clone = isMinneapolis(c)
  const [introSlot, homesSlot, localSlot] = suburbSlots(suburb.slug)
  const intro = sOpt(c, introSlot)
  const homes = sOpt(c, homesSlot)
  const local = sOpt(c, localSlot)

  return {
    // description from suburb-savage.html; the title gained the brand in the 2026-11 title pass
    suburbMeta: {
      title: suburbTitle(c, name, suburb.slug),
      description:
        localAreaSeo(c, suburb.slug)?.description ??
        suburbMetaDescription(clone ? name : short, c.state, areaHook(c, suburb.slug)),
    },

    // dump lines 17-21. `intro` (suburb.<slug>.intro) is Task 16's generated
    // per-area hero copy; falls back to the Savage template when absent.
    hero: {
      titleLines: suburbH1(c, name, suburb.slug),
      paragraphs:
        intro !== undefined
          ? [intro]
          : [
              t(
                `Ivy Cleans cleans homes in {city} and nearby towns, including ${name}. We wipe kitchens, baths, floors, and the surfaces that collect dust between visits.`,
                c,
              ),
              'Contact us today to book your quote.',
            ],
      links: slotLinks(c, introSlot),
      ctaLabel: CTA_LABEL,
    },

    // dump lines 22-23; generated homes slot when present
    houseCleaning: {
      heading: clone ? `House Cleaning ${name} ${c.state}` : `What does house cleaning in ${short} cover?`,
      links: slotLinks(c, homesSlot),
      paragraph:
        homes !== undefined
          ? homes
          : t(
              `House cleaning in ${name} covers the rooms you use every day. We dust reachable surfaces, clean kitchens and baths, vacuum and mop floors, and leave the house ready for the week ahead.`,
              c,
            ),
    },

    // dump lines 24-33; generated local slot when present
    benefits: {
      heading: clone ? `Benefits of House Cleaning ${name}` : `Why book house cleaning in ${short}?`,
      links: slotLinks(c, localSlot),
      paragraphs:
        local !== undefined
          ? [local]
          : [
              'A clean house is easier to live in. We wipe the kitchen, scrub the baths, and take dust off floors, sills, and baseboards.',
              'Regular visits keep grease, soap film, and tracked-in dirt from building up. Book a deep clean when grout, vents, and cabinet tops need more time.',
            ],
      // the benefits list (dump 27-32) and eco line (33) are gone: identical on every area page
    },

    // dump lines 35-38
    // the areas next to this one, linked only when their pages exist
    nearby: {
      heading: clone ? 'Nearby areas we also serve' : 'Which nearby areas do we also serve?',
      links: c.hasSuburbPages
        ? (c.research.suburbs.find((s) => s.slug === suburb.slug)?.neighbors ?? [])
            .map((slug) => c.research.suburbs.find((s) => s.slug === slug))
            .filter((s): s is Suburb => s !== undefined)
            .map((s) => ({
              label: clone
                ? s.name
                : isAlexandria(c) || isBowie(c)
                  ? `House cleaning in ${shortAreaName(s.name)}`
                  : `${short} neighbors ${shortAreaName(s.name)}`,
              href: cityHref(c, `/${s.slug}`),
            }))
        : [],
    },

    // three services chosen from this area's research, so sibling pages differ
    otherServices: {
      heading: clone ? 'Our Different Services' : `Which other cleaning services are available in ${short}?`,
      intro: clone ? `Other Services Offered In ${name} Include:` : `These house cleaning services are available in ${short}.`,
      links: uniqueAreaLinks([
        ...pickOtherServices(c.research.suburbs.find((s) => s.slug === suburb.slug)).map((slug) => ({
          label: clone
            ? `${serviceBySlug(slug)?.name ?? slug} ${name}`
            : `${serviceBySlug(slug)?.name ?? slug} in ${short}`,
          href: cityHref(c, `/services/${slug}`),
        })),
        ...(clone ? [] : areaMoneyLinks(c, name, suburb.slug)),
      ]),
    },

    // the operator's own photos, or nothing
    workInAction: {
      heading: 'Our Work In Action',
      // copied so callers can't mutate the loaded doc
      images: [...(c.ops?.photos ?? [])],
    },

    // dump lines 40-42 minus the heading, which was a banned phrase
    closing: {
      heading: `Ready to book in ${name}?`,
      paragraph: `Contact us today to book house cleaning in ${name}.`,
      ctaLabel: CTA_LABEL,
    },

    faqs: localAreaSeo(c, suburb.slug)?.faqs ?? [],
  }
}
