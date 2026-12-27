import type { Faq } from './faqs'

export type BowieAreaSeo = {
  titleLead: string
  h1Place: string
  description: string
  faqs: Faq[]
}

/** Bowie area titles, unique snippets, and local FAQs. Other cities keep the shared suburb templates. */
export const BOWIE_AREA_SEO: Record<string, BowieAreaSeo> = {
  'belair-at-bowie': {
    titleLead: 'House Cleaning in Belair at Bowie, MD',
    h1Place: 'Belair at Bowie, MD',
    description:
      'House cleaning in Belair at Bowie, MD for 1960s ranches with original kitchens and baths. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'How do you clean a Belair at Bowie house that still has its original kitchen?',
        a: 'Many homes in Somerset, Kenilworth, and Tulip Grove still have 1960s tile, grout, and enamel. We use non-abrasive products and soft pads on those finishes, and we switch products when a kitchen or bath has been remodeled.',
      },
      {
        q: 'Why do Belair at Bowie entries need extra time in spring and fall?',
        a: 'The mature trees planted with these sections drop leaves, pollen, and sap onto walks and sills. We spend extra time on foyers, mats, and window tracks in those seasons.',
      },
      {
        q: 'Do you clean the later Belair at Bowie sections as well as the first streets?',
        a: 'Yes. We clean homes in Foxhill, Meadowbrook, Whitehall, Yorktown, and the other named sections. Tell us the street and whether the kitchen or baths are original when you request a quote.',
      },
      {
        q: 'Can I book a move-out clean for a Belair at Bowie listing?',
        a: 'Yes. A move-in or move-out visit covers cabinets, appliances, baths, and floors after the furniture is out, which helps with listing photos or a lease walkthrough.',
      },
    ],
  },
  'pointer-ridge': {
    titleLead: 'House Cleaning in Pointer Ridge, Bowie',
    h1Place: 'Pointer Ridge, Bowie',
    description:
      'House cleaning in Pointer Ridge, Bowie for ranch and Cape Cod homes plus Amber Ridge townhomes. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'What housing is most common on Pointer Ridge cleaning visits?',
        a: 'Most homes here are ranch and Cape Cod houses built between 1968 and 1977, with newer townhomes in Amber Ridge. Ranches keep the work on one floor. Capes add sloped ceilings and knee walls that collect dust.',
      },
      {
        q: 'Why does Pointer Ridge need extra floor care in the fall?',
        a: 'The city runs two leaf pickups for this neighborhood, in late October and late November. Leaves sit at the curb and blow back across stone walks, so we give foyers and entry rugs extra time that season.',
      },
      {
        q: 'Do Amber Ridge townhomes take a different plan than the older ranches?',
        a: 'Yes. Townhomes stack rooms over stairs, with modern finishes that show fingerprints. We vacuum each tread and wipe rails on the way through, then clean the baths on every floor.',
      },
      {
        q: 'Can I book a move-out clean for a larger Pointer Ridge home?',
        a: 'Yes. Some of these houses run to seven bedrooms. Share the bedroom and bathroom count when you request a quote so the visit matches the house.',
      },
    ],
  },
  'glenn-dale': {
    titleLead: 'House Cleaning in Glenn Dale, Bowie MD',
    h1Place: 'Glenn Dale, Bowie',
    description:
      'House cleaning in Glenn Dale near Bowie for ramblers, colonials, and newer subdivision homes on wooded lots. Recurring and deep visits. Request a quote.',
    faqs: [
      {
        q: 'How do wooded Glenn Dale lots change a cleaning visit?',
        a: 'Many homes sit under mature trees along winding roads. Leaf litter and yard dirt ride in on shoes, so we spend extra time on entry floors, rugs, and the bottom stair.',
      },
      {
        q: 'Do you clean both older Glenn Dale ramblers and newer subdivision homes?',
        a: 'Yes. Glenn Dale Heights, Duvall Manor, and Hillmeade Manor still hold mid-century ramblers and split-levels. Later streets add colonials and larger subdivision houses. We match products to older grout and to newer finishes.',
      },
      {
        q: 'When is a post-construction clean useful in Glenn Dale?',
        a: 'Fairway Estates sits on the former Glenn Dale Golf Club land. A first clean after construction lifts fine dust from new floors, sills, and window tracks before the house is lived in.',
      },
      {
        q: 'Why do Glenn Dale split-levels take extra stair work?',
        a: 'A short flight of stairs sits between floors, and those treads collect grit from the yard. We vacuum each step and wipe the rail on every visit.',
      },
    ],
  },
  crofton: {
    titleLead: 'House Cleaning in Crofton near Bowie',
    h1Place: 'Crofton near Bowie',
    description:
      'House cleaning in Crofton near Bowie for Triangle originals, later subdivisions, and condos. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'Do you clean homes in Crofton even though it is in Anne Arundel County?',
        a: 'Yes. Ivy Cleans Bowie cleans homes in Crofton, including the original Crofton Triangle and later neighborhoods such as Crofton Meadows, Crofton Woods, and Courts of Crofton.',
      },
      {
        q: 'What should I know about cleaning an original Crofton Triangle house?',
        a: 'The first houses went up in 1964. Many still have wood trim and older fixtures. We hand-wipe casings, baseboards, and stair rails instead of skimming those profiles.',
      },
      {
        q: 'Do you clean Crofton condos and apartments as well as houses?',
        a: 'Yes. Apartment and condo visits cover the kitchen, baths, floors, and living areas inside your unit. Share building access notes when you request a quote.',
      },
      {
        q: 'Which Crofton visit should I book first?',
        a: 'If trim, grout, and glass have been left for months, start with a deep cleaning. After that, recurring standard visits keep kitchens, baths, and floors in shape.',
      },
    ],
  },
  woodmore: {
    titleLead: 'House Cleaning in Woodmore, Bowie MD',
    h1Place: 'Woodmore, Bowie',
    description:
      'House cleaning in Woodmore, Bowie for gated lake and golf-course homes and townhouses. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'How does the Woodmore gate affect a cleaning visit?',
        a: 'Woodmore is a gated community. We arrange access or check in with HOA security before we arrive, so the visit starts at your door. Tell us the gate instructions when you request a quote.',
      },
      {
        q: 'Do lake and fairway homes need extra window and entry work?',
        a: 'Homes that back to the 67-acre lake or the golf course pick up pollen, grass clippings, and a damp film on rear glass. We clean patio door tracks, sills, and the rear entry first.',
      },
      {
        q: 'Can you clean a larger Woodmore estate?',
        a: 'Yes. Homes here range from townhouses to estates with several full baths and a finished lower level. We plan the visit room by room. Share the bedroom and bathroom count with your quote request.',
      },
      {
        q: 'Which Woodmore neighborhoods do you cover?',
        a: 'We clean homes in Woodmore Estates, Woodmore Highlands, Beechfield Manors, Woods of Woodmore, Woodmore North, and Pleasant Prospect.',
      },
    ],
  },
  'old-town-bowie': {
    titleLead: 'House Cleaning in Old Town Bowie, MD',
    h1Place: 'Old Town Bowie, MD',
    description:
      'House cleaning in Old Town Bowie, MD for Victorian houses, bungalows, Cape Cods, and townhomes. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'How do you clean an older Old Town Bowie house?',
        a: 'Old Town Bowie, also called Old Bowie and historically Huntington, still holds century-old houses, restored Victorians with wraparound porches, and bungalows from the 1930s. We use gentle products on original wood and painted trim.',
      },
      {
        q: 'Do older Old Town Bowie homes need a slower first visit?',
        a: 'Many of these houses may need renovations, and original surfaces show wear. A first deep clean often takes longer while we learn the trim, stairs, and baths.',
      },
      {
        q: 'Do you clean the newer townhomes and condos in Old Town Bowie?',
        a: 'Yes. Alongside the older houses there is a handful of more recently built townhomes and condos. We match the visit to the rooms and finishes in that home.',
      },
      {
        q: 'Can I book a move-out clean for an Old Town Bowie rental or sale?',
        a: 'Yes. A move-in or move-out visit covers cabinets, appliances, baths, and floors after the furniture is out. Request a quote with the home size and your date.',
      },
    ],
  },
  fairwood: {
    titleLead: 'House Cleaning in Fairwood, Bowie MD',
    h1Place: 'Fairwood, Bowie',
    description:
      'House cleaning in Fairwood, Bowie for Colonial-style homes, townhouses, and wooded cul-de-sac lots. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'What housing is typical on a Fairwood cleaning visit?',
        a: 'Fairwood is a master-planned community with sidewalk-lined streets, parks, paths, and a mix of single-family homes and townhouses. Many houses sit on wooded cul-de-sac or corner homesites.',
      },
      {
        q: 'Why do Fairwood entries pick up mulch and yard debris?',
        a: 'Newer sections have young landscaping and fresh mulch. That material rides in on shoes, so we give foyers and the floor just inside the door extra time.',
      },
      {
        q: 'Do you clean The Bequest at Fairwood?',
        a: 'Yes. The Bequest at Fairwood is a gated enclave of custom estate homes inside Fairwood. Share gate instructions when you request a quote so the crew can reach the house.',
      },
      {
        q: 'Does Fairwood HOA access change a move-out clean?',
        a: 'Fairwood is a managed community with amenities and monthly HOA fees. Tell us about parking, amenity hours, and the walkthrough date when you book a move-in or move-out visit.',
      },
    ],
  },
  mitchellville: {
    titleLead: 'House Cleaning in Mitchellville, Bowie',
    h1Place: 'Mitchellville, Bowie',
    description:
      'House cleaning in Mitchellville near Bowie for ranch homes, Colonial Revivals, and townhomes. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'What homes do you clean in Mitchellville?',
        a: 'Housing here is mostly ranch-style homes and Colonial Revivals from the late 1900s and early 2000s, laid out in neat, tree-lined subdivisions. We clean single-family homes and townhomes.',
      },
      {
        q: 'Do you clean Mitchellville East?',
        a: 'Yes. Mitchellville East mixes single-family homes and townhomes near schools and parks. Townhome visits include stairs, rails, and the baths on each floor.',
      },
      {
        q: 'How do tree-lined Mitchellville streets show up indoors?',
        a: 'Established tree cover drops pollen in spring and leaves in fall. We wipe sills, clean entry floors, and vacuum the grit that rides in from the walk.',
      },
      {
        q: 'Is Woodmore part of a Mitchellville cleaning route?',
        a: 'Woodmore sits in the Mitchellville area and has its own area page. We clean both. If your home is inside the Woodmore gate, send the access notes with your quote request.',
      },
    ],
  },
}

export function bowieAreaSeo(slug: string): BowieAreaSeo | undefined {
  return BOWIE_AREA_SEO[slug]
}
