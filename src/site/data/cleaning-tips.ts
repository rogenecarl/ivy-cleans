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
  hubLead: string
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

const ALEXANDRIA_FAQS: GuideFaq[] = [
  {
    q: 'When does spring pollen coat Alexandria homes?',
    a: 'Tree pollen usually builds through April and into May. It settles on porch rails, sidewalk-level sills, and window tracks, then rides indoors on shoes. Older houses with original sashes let more of it in than a tightly sealed new condo.',
  },
  {
    q: 'Why do Alexandria bathrooms stay damp in summer?',
    a: 'From late May into mid-September the air stays muggy, so a shower that would dry quickly in cooler months can leave grout and glass wet for hours. Compact row-house baths and basement bathrooms hold that damp longest. Running the fan and wiping standing water helps between visits.',
  },
  {
    q: 'Why does Alexandria tap water leave spots on glass and fixtures?',
    a: 'The municipal supply is moderately hard to hard. Minerals dry as a white film on shower glass, faucets, and stainless sinks. Ordinary glass cleaner often smears that film. A remover made for mineral deposits is what lifts it.',
  },
  {
    q: 'How does frequent rain affect floors in Alexandria?',
    a: 'Alexandria sees rain on more days than most of Virginia, so mud and grit come in on shoes in most months, not only in spring. Entry floors, runners, and the first few feet of hallway take the wear. A regular clean that actually mops those paths keeps grit from grinding into older wood.',
  },
  {
    q: 'What should I know before cleaning an older Alexandria house?',
    a: 'Many Old Town, Del Ray, and Rosemont homes have original hardwood, plaster, and painted trim. Those surfaces want gentle products and a damp cloth rather than a harsh scrub. Newer condos and townhomes can take a firmer hand on tile and quartz.',
  },
  {
    q: 'Which Ivy Cleans visit helps with pollen, humidity, and hard water?',
    a: 'A standard cleaning keeps pollen, grit, and bathroom film from building week to week. A deep cleaning is the better first visit when grout, tracks, vents, and mineral scale have sat for months. Move-in or move-out cleaning covers the same local conditions in an empty house. We clean homes only, and every visit is quoted.',
  },
]

const AUSTIN_FAQS: GuideFaq[] = [
  {
    q: 'Why is there yellow dust on furniture in Austin every winter?',
    a: 'Cedar, also called juniper, pollen peaks from December through February, and January is usually the worst stretch. The fine grains settle on dark furniture, sills, and window tracks within days, even with the windows closed.',
  },
  {
    q: 'How does oak pollen show up in Austin homes in spring?',
    a: 'Oak pollen follows cedar in spring and coats sills, screens, and floors. It rides in on shoes and pets, then the AC moves it onto shelves, blinds, and vent covers.',
  },
  {
    q: 'Why does Austin shower glass stay cloudy?',
    a: 'Austin tap water comes from the Edwards Aquifer and is hard. Minerals dry as white spots on shower glass, faucets, and fixtures. Ordinary glass cleaner often smears that film. A remover made for mineral deposits is what lifts it.',
  },
  {
    q: 'Why do Austin bathrooms stay damp in the morning?',
    a: 'Morning humidity in Austin is often high, so showers and grout dry slowly. That damp stretch lets soap film start in tracks and corners, especially in a bath with a weak fan or no window.',
  },
  {
    q: 'Why is there grit in a new Austin house months after move-in?',
    a: 'New builds and remodels leave fine drywall and limestone dust in window tracks, vents, and cabinet corners. The grit keeps showing up after the crew leaves, which is why a first visit is often a deep clean.',
  },
  {
    q: 'Which Ivy Cleans visit helps with pollen, hard water, and dust?',
    a: 'A standard cleaning keeps pollen, grit, and bathroom film from building week to week. A deep cleaning is the better first visit when grout, tracks, vents, and hard-water scale have sat for months. Compare the packages, then request a quote.',
  },
]

function orlandoGuide(c: CityContent): CityGuide {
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
    hubLead: 'For oak pollen, humidity, and hard water',
    faqs: ORLANDO_FAQS,
    links: [
      { label: 'Standard cleaning', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Move-in / move-out cleaning', href: cityHref(c, '/services/move-in-move-out-cleaning') },
      { label: 'Book a cleaning', href: cityHref(c, '/book-now') },
    ],
  }
}

function alexandriaGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Alexandria Cleaning Tips for Pollen, Humidity, Hard Water',
      description:
        'How spring pollen, summer humidity, hard water, and frequent rain affect Alexandria homes, and which house cleaning visit helps. Read the guide.',
    },
    h1: 'Alexandria Cleaning Tips for Pollen, Humidity, Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Alexandria houses deal with April pollen, muggy summers, mineral-heavy tap water, and rain that tracks mud indoors most of the year. Older row houses and bungalows add original wood and plaster that need a gentler hand. This guide answers the questions we hear from local households, then points you to the residential visit that matches the problem.',
    hubLead: 'For pollen, humidity, hard water, and older-home care',
    faqs: ALEXANDRIA_FAQS,
    links: [
      { label: 'Standard cleaning for weekly pollen and dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for grout, tracks, and mineral film', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Alexandria house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request an Alexandria cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}

const BOWIE_FAQS: GuideFaq[] = [
  {
    q: 'When does spring pollen coat Bowie homes?',
    a: 'Oak and pine pollen usually builds through April. It settles on decks, sills, and window tracks, then rides indoors on shoes. Houses under mature trees in Belair at Bowie, Glenn Dale, and Pointer Ridge see more of it than a tightly sealed newer townhome.',
  },
  {
    q: 'Why do Bowie bathrooms stay damp in summer?',
    a: 'Summers here are hot and humid, so a shower that would dry quickly in cooler months can leave grout and glass wet for hours. Hall baths with small fans hold that damp longest. Running the fan and wiping standing water helps between visits.',
  },
  {
    q: 'Why does Bowie tap water leave spots on glass and fixtures?',
    a: 'The municipal supply comes from local aquifers and is moderately hard. Minerals dry as a light film on shower glass, faucets, and stainless sinks. Ordinary glass cleaner often smears that film. A remover made for mineral deposits is what lifts it.',
  },
  {
    q: 'How does rain and winter salt affect Bowie floors?',
    a: 'Clay soil turns to mud after rain, and that grit comes in on shoes most of the year. Winter adds salt and de-icer from treated streets. Entry floors, runners, and the first few feet of hallway take the wear.',
  },
  {
    q: 'What should I know before cleaning an older Bowie house?',
    a: 'Many Belair at Bowie and Old Town Bowie homes still have original tile, wood trim, and older fixtures. Those surfaces want gentle products and a damp cloth. Newer Fairwood and Mitchellville houses can take a firmer hand on tile and quartz.',
  },
  {
    q: 'Which Ivy Cleans visit helps with pollen, humidity, and tracked-in grit?',
    a: 'A standard cleaning keeps pollen, grit, and bathroom film from building week to week. A deep cleaning is the better first visit when grout, tracks, vents, and mineral film have sat for months. Move-in or move-out cleaning covers the same local conditions in an empty house. We clean homes only, and every visit is quoted.',
  },
]

function bowieGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Bowie Cleaning Tips for Pollen and Humidity',
      description:
        'How spring pollen, summer humidity, moderately hard water, and tracked-in mud affect Bowie homes, and which house cleaning visit helps. Read the guide.',
    },
    h1: 'Bowie Cleaning Tips for Pollen, Humidity, Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Bowie houses deal with April pollen, humid summers, moderately hard tap water, and mud that tracks indoors after rain. Older Belair at Bowie and Old Town Bowie homes add original tile and trim that need a gentler hand. This guide answers the questions we hear from local households, then points you to the residential visit that matches the problem.',
    hubLead: 'For pollen, humidity, hard water, and older-home care',
    faqs: BOWIE_FAQS,
    links: [
      { label: 'Standard cleaning for weekly pollen and dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for grout, tracks, and mineral film', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Bowie house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Bowie cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}

function austinGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Austin Cleaning Tips for Cedar, Oak, and Hard Water',
      description:
        'How cedar pollen, oak pollen, Edwards Aquifer hard water, and morning humidity affect Austin homes, and which house cleaning visit helps. Read the guide.',
    },
    h1: 'Austin Cleaning Tips for Cedar, Oak, and Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Austin houses deal with cedar pollen in winter, oak pollen in spring, hard Edwards Aquifer water, and damp mornings. New-build dust adds grit in growing neighborhoods. This guide answers the questions we hear from local households, then points you to the visit that matches the problem.',
    hubLead: 'For cedar pollen, oak pollen, hard water, and humidity',
    faqs: AUSTIN_FAQS,
    links: [
      { label: 'Standard cleaning for weekly pollen and dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale and tracks', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Austin house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request an Austin cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}

export function cityGuide(c: CityContent): CityGuide | null {
  const key = cityKeyOf(c)
  if (key === 'orlando') return orlandoGuide(c)
  if (key === 'austin') return austinGuide(c)
  if (key === 'alexandria') return alexandriaGuide(c)
  if (key === 'bowie') return bowieGuide(c)
  return null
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
