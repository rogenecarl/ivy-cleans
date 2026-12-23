import type { CityContent } from '@/server/content/types'
import { cityHref, cityKeyOf } from '@/server/content/interpolate'
import { absoluteHref, cityOrigin } from './seo'

export const CLEANING_TIPS_PATH = '/cleaning-tips'

export type GuideFaq = { q: string; a: string }

export type GuideLink = { label: string; href: string }

export type CityGuide = {
  path: string
  navLabel: string
  meta: { title: string; description: string }
  h1: string
  eyebrow: string
  intro: string
  faqs: GuideFaq[]
  links: GuideLink[]
}

const ORLANDO_FAQS: GuideFaq[] = [
  {
    q: 'When is oak pollen season in Orlando?',
    a: 'Oak pollen in Central Florida usually builds from late winter into spring, with the heaviest stretch often falling between February and May. Live oak and laurel oak are common across Orlando, and their grains are fine enough to stay in the air and settle indoors. Pine pollen is the yellow dust you can see on cars; oak pollen is harder to spot and is the one that coats sills, screens, and fan blades.',
  },
  {
    q: 'How does oak pollen get inside an Orlando home?',
    a: 'It rides in on shoes, pets, and clothing, and it slips through screens and sliders. Once inside, air conditioning that runs most of the year keeps moving it onto shelves, blinds, ceiling fans, and return vents. Wiping those surfaces and vacuuming with a sealed filter does more than a quick dust of the coffee table.',
  },
  {
    q: 'Why does humidity cause mildew in Orlando homes?',
    a: 'Orlando sits in a humid subtropical climate. Morning humidity is often high, bathrooms stay damp after a shower, and rooms on exterior walls dry slowly. Mildew shows up on grout, caulk, shower door tracks, and closet corners long before the rest of the house looks dirty. It is a year-round condition here, not a summer-only one.',
  },
  {
    q: 'How can I keep mildew from coming back between cleanings?',
    a: 'Run the bath fan during and after a shower, leave the door open so the room can dry, and wipe standing water off glass and sills. Keep indoor humidity down with the air conditioning rather than leaving the house closed and warm. A regular clean that actually scrubs grout and tracks matters more than spraying a fragrance over a film that is still there.',
  },
  {
    q: 'Why does Orlando water leave white spots on glass and fixtures?',
    a: 'Central Florida drinking water is drawn from the Floridan aquifer, which runs through limestone. Calcium and magnesium dissolve into that water and dry as a chalky film on shower glass, faucets, and dark tile. Sprinklers leave the same mineral spots on the lower window panes. Ordinary glass cleaner often smears the film; a descaler made for mineral deposits is what lifts it.',
  },
  {
    q: 'Which Ivy Cleans visit helps with pollen, mildew, and hard water?',
    a: 'A standard cleaning keeps pollen, grit, and bathroom film from building week to week. A deep cleaning is the better first visit when grout, tracks, vents, and hard-water scale have been left for months. Move-in or move-out cleaning covers the same climate problems in an empty house, including cabinets, closets, and the backs of doors. We clean homes only.',
  },
]

export function cityGuide(c: CityContent): CityGuide | null {
  if (cityKeyOf(c) !== 'orlando') return null
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Orlando Cleaning Tips for Pollen, Humidity & Hard Water',
      description:
        'How oak pollen, Central Florida humidity, and hard water affect Orlando homes, and which house cleaning visit helps with each one. Read the guide.',
    },
    h1: 'Orlando Cleaning Tips for Pollen, Humidity & Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Orlando houses deal with three things most of the year: oak pollen, damp air, and mineral-heavy water. This guide answers the questions we hear from homeowners here, then points you to the residential cleaning visit that matches the problem.',
    faqs: ORLANDO_FAQS,
    links: [
      { label: 'Standard cleaning', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Move-in / move-out cleaning', href: cityHref(c, '/services/move-in-move-out-cleaning') },
      { label: 'Book a cleaning', href: cityHref(c, '/book-now') },
    ],
  }
}

export function guideFaqJsonLd(guide: CityGuide): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

export function guideArticleJsonLd(c: CityContent, guide: CityGuide): Record<string, unknown> {
  const url = cityOrigin(c) ? absoluteHref(c, guide.path) : guide.path
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.meta.description,
    about: { '@type': 'City', name: c.city },
    author: { '@type': 'Organization', name: 'Ivy Cleans' },
    url,
    mainEntityOfPage: url,
  }
}
