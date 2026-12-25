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
  austinAreaMoneyLinks,
  austinSuburbH1,
  austinSuburbHeadings,
  austinSuburbMeta,
  austinSuburbTitle,
  isAustin,
} from './austin-pages'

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
}

const CTA_LABEL = 'Set an appointment 👈' // dump lines 21, 34, 42

function uniqueAreaLinks(links: { label: string; href: string }[]): { label: string; href: string }[] {
  const seen = new Set<string>()
  return links.filter((link) => {
    if (seen.has(link.href)) return false
    seen.add(link.href)
    return true
  })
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
  const [introSlot, homesSlot, localSlot] = suburbSlots(suburb.slug)
  const intro = sOpt(c, introSlot)
  const homes = sOpt(c, homesSlot)
  const local = sOpt(c, localSlot)

  return {
    // description from suburb-savage.html; the title gained the brand in the 2026-11 title pass
    suburbMeta: {
      title: isAustin(c) ? austinSuburbTitle(name) : `House Cleaning Service in ${name}, ${c.state} | Ivy Cleans`,
      description: isAustin(c)
        ? austinSuburbMeta(name)
        : suburbMetaDescription(name, c.state, areaHook(c, suburb.slug)),
    },

    // dump lines 17-21. `intro` (suburb.<slug>.intro) is Task 16's generated
    // per-area hero copy; falls back to the Savage template when absent.
    hero: {
      titleLines: isAustin(c) ? austinSuburbH1(name) : ['House Cleaning in', `${name}, ${c.state}`],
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
      heading: isAustin(c) ? austinSuburbHeadings(name).homes : `House Cleaning ${name} ${c.state}`,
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
      heading: isAustin(c) ? austinSuburbHeadings(name).local : `Benefits of House Cleaning ${name}`,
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
      heading: isAustin(c) ? austinSuburbHeadings(name).nearby : 'Nearby areas we also serve',
      links: c.hasSuburbPages
        ? (c.research.suburbs.find((s) => s.slug === suburb.slug)?.neighbors ?? [])
            .map((slug) => c.research.suburbs.find((s) => s.slug === slug))
            .filter((s): s is Suburb => s !== undefined)
            .map((s) => ({
              label: isAustin(c)
                ? `${name} neighbors ${s.name === 'South Congress (SoCo)' ? 'South Congress' : s.name}`
                : s.name,
              href: cityHref(c, `/${s.slug}`),
            }))
        : [],
    },

    // three services chosen from this area's research, so sibling pages differ
    otherServices: {
      heading: isAustin(c) ? austinSuburbHeadings(name).other : 'Our Different Services',
      intro: isAustin(c)
        ? `These house cleaning services are available in ${name}.`
        : `Other Services Offered In ${name} Include:`,
      links: uniqueAreaLinks([
        ...pickOtherServices(c.research.suburbs.find((s) => s.slug === suburb.slug)).map((slug) => ({
          label: isAustin(c)
            ? `${serviceBySlug(slug)?.name ?? slug} in ${name}`
            : `${serviceBySlug(slug)?.name ?? slug} ${name}`,
          href: cityHref(c, `/services/${slug}`),
        })),
        ...(isAustin(c) ? austinAreaMoneyLinks(c, name, suburb.slug) : []),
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
  }
}
