// Austin-only titles, H1s, headings, and a few body links. Other cities keep the shared templates.
import type { CityContent } from '@/server/content/types'
import { cityHref, cityKeyOf } from '@/server/content/interpolate'

export function isAustin(c: Pick<CityContent, 'city'>): boolean {
  return cityKeyOf(c) === 'austin'
}

export function austinFrontMeta(): { title: string; description: string } {
  return {
    title: 'House Cleaning in Austin, TX | Ivy Cleans',
    description:
      'Ivy Cleans provides house cleaning in Austin, TX, including recurring, deep, and move-out visits for homes, condos, and rentals. Request a quote.',
  }
}

export function austinFrontH1(): string {
  return 'House Cleaning in Austin, TX'
}

export function austinPackagesMeta(): { title: string; description: string } {
  return {
    title: 'House Cleaning Packages in Austin, TX | Ivy Cleans',
    description:
      'Compare house cleaning packages in Austin, TX: Basic, Deep, and Moving visits from Ivy Cleans, with a room-by-room list of what each visit covers.',
  }
}

export function austinPackagesH1(): string {
  return 'House Cleaning Packages in Austin, TX'
}

export function austinContactMeta(): { title: string; description: string } {
  return {
    title: 'House Cleaning Contact in Austin, TX | Ivy Cleans',
    description:
      'Contact Ivy Cleans about house cleaning in Austin, TX. Call (512) 273-3392 or send a note. We try to answer every enquiry within 24 hours on business days.',
  }
}

export function austinAboutMeta(): { title: string; description: string } {
  return {
    title: 'About Austin House Cleaning | Ivy Cleans',
    description:
      'Ivy Cleans has cleaned homes in Austin, TX since 2024. Maria leads a crew of four. Read who we are, how visits work, and how to book a house cleaning.',
  }
}

export function austinPrivacyMeta(): { title: string; description: string } {
  return {
    title: 'Privacy Policy for Austin Clients | Ivy Cleans',
    description:
      'This policy explains how Ivy Cleans collects, uses, and protects personal information when you visit the Austin site or book a house cleaning.',
  }
}

export function austinBookMeta(): { title: string; description: string } {
  return {
    title: 'Book House Cleaning in Austin, TX | Ivy Cleans',
    description:
      'Book a house cleaning with Ivy Cleans in Austin, TX. Fill in the short form and we will send a free quote for the visit your home needs.',
  }
}

export function austinFaqMeta(): { title: string; description: string } {
  return {
    title: 'House Cleaning FAQ in Austin, TX | Ivy Cleans',
    description:
      'Answers about booking, payment, equipment, and what a house cleaning visit covers in Austin, TX. Read the FAQ, then request a quote from Ivy Cleans.',
  }
}

export function austinBlogMeta(): { title: string; description: string; h1: string } {
  return {
    title: 'House Cleaning Tips in Austin, TX | Ivy Cleans',
    description:
      'House cleaning tips for Austin, TX homes, including pollen, hard water, and dust. Read the notes, then book the visit that fits your house.',
    h1: 'House Cleaning Tips in Austin, TX',
  }
}

export function austinAreasMeta(): { title: string; description: string; h1: string; intro: string } {
  return {
    title: 'House Cleaning Areas in Austin, TX | Ivy Cleans',
    description:
      'Find house cleaning across Austin, TX and nearby towns, including Mueller, Round Rock, Cedar Park, and Georgetown. Open an area page or book a visit.',
    h1: 'House Cleaning Areas in Austin, TX',
    intro:
      'Ivy Cleans cleans homes across Austin and nearby towns, including Mueller, Round Rock, Georgetown, Cedar Park, Leander, Pflugerville, Hyde Park, Travis Heights, South Congress, and Tarrytown. Each area page covers the housing and local conditions our crews work with. Pick a neighborhood below, compare house cleaning packages, or book a visit.',
  }
}

export function austinSuburbTitle(name: string): string {
  const short = name === 'South Congress (SoCo)' ? 'South Congress' : name
  return `House Cleaning in ${short}, TX | Ivy Cleans`
}

export function austinSuburbH1(name: string): [string, string] {
  const short = name === 'South Congress (SoCo)' ? 'South Congress' : name
  return ['House Cleaning in', `${short}, TX`]
}

export function austinSuburbMeta(name: string): string {
  const short = name === 'South Congress (SoCo)' ? 'South Congress' : name
  return `House cleaning in ${short}, TX from Ivy Cleans. Recurring, deep, and move-out visits for local homes. Request a free quote for your house today.`
}

export function austinHomeHeadings() {
  return {
    intro: 'What house cleaning in Austin covers',
    packages: 'Which house cleaning package fits your home?',
    areas: 'Where does Ivy Cleans clean in Austin?',
    faq: 'What do Austin customers ask before booking?',
    priority: 'How Ivy Cleans works in Austin',
  }
}

export function austinSuburbHeadings(name: string) {
  const short = name === 'South Congress (SoCo)' ? 'South Congress' : name
  return {
    homes: `What does house cleaning in ${short} cover?`,
    local: `Why book house cleaning in ${short}?`,
    nearby: `Which nearby areas do we also serve?`,
    other: `Which other cleaning services are available in ${short}?`,
  }
}

export type AustinAreaLink = { label: string; href: string }

/** Extra body links so apartment and Airbnb pages clear 3 contextual inbound links. */
export function austinAreaMoneyLinks(c: CityContent, name: string, slug: string): AustinAreaLink[] {
  const short = name === 'South Congress (SoCo)' ? 'South Congress' : name
  const apartmentAnchors: Record<string, string> = {
    'round-rock': 'Apartment cleaning for Round Rock condos',
    georgetown: 'Condo cleaning on Georgetown visits',
    'cedar-park': 'Apartment cleaning in Cedar Park',
    leander: 'Condo cleaning for Leander rentals',
    pflugerville: 'Apartment cleaning in Pflugerville',
    'hyde-park': 'Garden apartment cleaning in Hyde Park',
    'travis-heights': 'Apartment cleaning in Travis Heights',
    'south-congress-soco': 'Condo cleaning off South Congress',
    tarrytown: 'Apartment cleaning near Tarrytown homes',
    mueller: 'Apartment and condo cleaning in Mueller',
  }
  const airbnbAnchors: Record<string, string> = {
    'round-rock': 'Airbnb turnover cleaning in Round Rock',
    georgetown: 'Short-term rental cleaning in Georgetown',
    'cedar-park': 'Rental turnover cleaning in Cedar Park',
    leander: 'Airbnb cleaning for Leander stays',
    pflugerville: 'Vacation rental cleaning in Pflugerville',
    'hyde-park': 'Short-stay rental cleaning in Hyde Park',
    'travis-heights': 'Airbnb cleaning in Travis Heights',
    'south-congress-soco': 'Rental turnover cleaning in South Congress',
    tarrytown: 'Short-term rental cleaning in Tarrytown',
    mueller: 'Townhome turnover cleaning in Mueller',
  }
  const packageAnchors: Record<string, string> = {
    'round-rock': 'Compare Round Rock cleaning packages',
    georgetown: 'Compare Georgetown cleaning packages',
    'cedar-park': 'Compare Cedar Park cleaning packages',
    leander: 'Compare Leander cleaning packages',
    pflugerville: 'Compare Pflugerville cleaning packages',
    'hyde-park': 'Compare Hyde Park cleaning packages',
    'travis-heights': 'Compare Travis Heights cleaning packages',
    'south-congress-soco': 'Compare South Congress cleaning packages',
    tarrytown: 'Compare Tarrytown cleaning packages',
    mueller: 'Compare Mueller cleaning packages',
  }
  return [
    { label: apartmentAnchors[slug] ?? `Apartment cleaning in ${short}`, href: cityHref(c, '/services/apartment-cleaning') },
    { label: airbnbAnchors[slug] ?? `Airbnb cleaning in ${short}`, href: cityHref(c, '/services/airbnb-cleaning') },
    { label: packageAnchors[slug] ?? `Compare ${short} cleaning packages`, href: cityHref(c, '/cleaning-services') },
  ]
}

export function austinJobTitle(place: string): string {
  const short = place.replace('South Congress (SoCo), TX', 'South Congress, TX')
  const title = `House Cleaning Jobs in ${short} | Ivy Cleans`
  return title.length <= 60 ? title : `Cleaning Jobs in ${short} | Ivy Cleans`
}

export function austinPartnerTitle(): string {
  return 'Cleaning Subcontract Work in Austin, TX | Ivy Cleans'
}
