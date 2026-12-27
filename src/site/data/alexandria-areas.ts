import type { Faq } from './faqs'

export type AlexandriaAreaSeo = {
  titleLead: string
  description: string
  faqs: Faq[]
}

/** Alexandria area titles, unique snippets, and local FAQs. Other cities keep the shared suburb templates. */
export const ALEXANDRIA_AREA_SEO: Record<string, AlexandriaAreaSeo> = {
  'old-town': {
    titleLead: 'House Cleaning in Old Town Alexandria',
    description:
      'House cleaning in Old Town Alexandria for historic row houses and townhouses. Recurring, deep, and move-out visits from Ivy Cleans. Request a quote.',
    faqs: [
      {
        q: 'How do you clean an Old Town row house without harming original wood?',
        a: 'Many Old Town homes have wide-plank floors, plaster walls, and painted trim that cannot be replaced from a store. We use gentle products, soft cloths, and a slower pace on those surfaces, and we carry supplies up the narrow stairs by hand.',
      },
      {
        q: 'Where does the crew park for an Old Town cleaning?',
        a: 'Parking in the historic core is tight, and many homes have no off-street space. We plan where the van goes before we arrive and bring everything in on foot.',
      },
      {
        q: 'Do Old Town homes need extra work after rain or river weather?',
        a: 'Rain tracks mud across old floorboards, and waterfront blocks can stay damp after storms. We give entry floors, sills, and the first stretch of hallway extra time on those visits.',
      },
      {
        q: 'Can I book a move-out clean for an Old Town rental or sale?',
        a: 'Yes. A move-in or move-out visit covers cabinets, appliances, baths, and floors after the furniture is out, which helps with a lease walkthrough or listing photos. Request a quote with the home size and your date.',
      },
    ],
  },
  'del-ray': {
    titleLead: 'House Cleaning in Del Ray Alexandria',
    description:
      'House cleaning in Del Ray Alexandria for bungalows, foursquares, and townhomes. Recurring, deep, and move-out visits from Ivy Cleans. Request a quote.',
    faqs: [
      {
        q: 'What makes cleaning a Del Ray bungalow different?',
        a: 'Most original houses here date from the 1910s to the 1940s. Deep window casings, grooved trim, and older hardwood collect dust in places a new build does not have, so a first deep clean often takes longer while we learn the house.',
      },
      {
        q: 'Do you clean the newer townhomes mixed in with Del Ray bungalows?',
        a: 'Yes. Del Ray II, Hume, Mount Ida, and St. Elmo include both older houses and newer townhomes. We match products to old wood and plaster in the historic homes and to newer tile and fixtures in the later builds.',
      },
      {
        q: 'How does wet weather show up inside a Del Ray home?',
        a: 'Del Ray sits in the Hooffs Run watershed, and heavy rain can leave ground-level rooms damp. We watch entry floors, basement baths, and window sills for tracked-in mud and moisture.',
      },
      {
        q: 'Which Del Ray visit should I book first?',
        a: 'If the house has not had a thorough clean in months, start with a deep cleaning so trim, grout, and glass are reset. After that, recurring standard visits keep kitchens, baths, and floors in shape.',
      },
    ],
  },
  rosemont: {
    titleLead: 'House Cleaning in Rosemont Alexandria',
    description:
      'House cleaning in Rosemont Alexandria for bungalows, foursquares, and enlarged older homes. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'How do you clean a Rosemont house that has an older front and a newer addition?',
        a: 'Front rooms often keep older wood floors and painted trim, while added kitchens and baths have modern tile and fixtures. We clean each part for what it is, with gentler products on the original rooms.',
      },
      {
        q: 'Why do Rosemont entries need extra time?',
        a: 'Rosemont is a planted historic district. Leaves, mulch, and garden soil ride in on shoes and settle along front hall floors and porch thresholds, especially after rain.',
      },
      {
        q: 'Do you clean the original details in Rosemont bungalows?',
        a: 'Yes. Deep window sills, built-in cabinets, and staircase spindles hold dust in places newer houses lack. Those details take the longest on a first deep clean.',
      },
      {
        q: 'Which Rosemont neighborhoods do you cover?',
        a: 'We clean homes around Rosemont Park, the Rosemont Historic District, and Rucker-Johnson. Tell us the street and home type when you request a quote.',
      },
    ],
  },
  'belle-haven': {
    titleLead: 'House Cleaning in Belle Haven Alexandria',
    description:
      'House cleaning in Belle Haven Alexandria for country-club homes, Belle View condos, and newer builds. Recurring and deep visits. Request a quote.',
    faqs: [
      {
        q: 'How does the oak canopy change a Belle Haven cleaning?',
        a: 'The oaks along these winding streets drop pollen in spring, leaf litter in fall, and sap that rides in on shoes. We wipe sills and tracks, clear entry mats, and give front hall floors extra time.',
      },
      {
        q: 'Do you clean Belle View garden condos as well as detached houses?',
        a: 'Yes. Belle View’s early-1950s brick garden condos have smaller kitchens and tiled baths where every spot shows. Detached homes in Belle Haven proper often have older hardwood and painted trim that need a gentler hand.',
      },
      {
        q: 'When is a post-construction clean useful in Belle Haven?',
        a: 'New infill homes on established streets can leave fine dust in tracks, vents, and cabinet corners after the builders finish. A post-construction visit clears that grit before anyone moves in.',
      },
      {
        q: 'Can you clean larger homes in Belle Haven Mews or Belle Haven Estates?',
        a: 'Yes. We plan those visits room by room. Share the bedroom and bathroom count when you request a quote so the time matches the house.',
      },
    ],
  },
  'mount-vernon': {
    titleLead: 'House Cleaning in Mount Vernon Alexandria',
    description:
      'House cleaning in Mount Vernon Alexandria for Hollin Hills, Sequoyah, and larger Potomac-area homes. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'How do you plan a clean for a Hollin Hills house?',
        a: 'Hollin Hills homes pair long runs of glass with compact kitchens and original fittings. We use a gentle hand on those surfaces and never abrasive pads on the older finishes.',
      },
      {
        q: 'Do larger Mount Vernon on the Potomac houses take longer?',
        a: 'Yes. Many of those homes have five bedrooms, several full baths, and large rooms. Guest baths that sit unused still need grout and glass cleaned, so we give them the same attention as the primary bath.',
      },
      {
        q: 'What do wooded lots in Tauxemont and Hollin Hills bring indoors?',
        a: 'Wet leaves and mud reach entry floors in most months. We spend extra time on mats, thresholds, and the first stretch of floor inside the door.',
      },
      {
        q: 'Do you clean the townhome communities near Route 1?',
        a: 'Yes. Those 1980s townhomes stack rooms over several floors. We clean every level, including stairs, rails, and the baths on each floor.',
      },
    ],
  },
  franconia: {
    titleLead: 'House Cleaning in Franconia Alexandria',
    description:
      'House cleaning in Franconia Alexandria for ramblers, split-levels, and shaded postwar streets. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'What housing is most common on Franconia cleaning visits?',
        a: 'Most homes we clean here are ramblers, split-levels, and colonials from the 1950s and 1960s. Rose Hill, Wilton Woods, Bush Hill Woods, and Franconia Forest share that postwar look, with older trees over roomy lots.',
      },
      {
        q: 'Why do Franconia split-levels take extra stair work?',
        a: 'A short flight of stairs sits between floors, and those treads collect grit. We vacuum each step by hand and wipe the rail on the way through.',
      },
      {
        q: 'How do nearby building and road projects affect Franconia homes?',
        a: 'Fine dust from new construction and road work can drift in through screens and settle on sills and ceiling fan blades. We wipe those surfaces on the visit.',
      },
      {
        q: 'Are Franconia bathrooms from that era harder to clean?',
        a: 'Many still have small tile, lots of grout, and original fixtures. Those rooms need more time and gentler products than a new chrome bath.',
      },
    ],
  },
  kingstowne: {
    titleLead: 'House Cleaning in Kingstowne Alexandria',
    description:
      'House cleaning in Kingstowne Alexandria for townhouses, condos, and single-family homes. Recurring, deep, and move-out visits. Request a quote today.',
    faqs: [
      {
        q: 'Do Kingstowne HOA rules affect a cleaning visit?',
        a: 'Most housing here falls under KROC, and many townhomes and condos add a sub-association. Parking, building access, and elevator reservations can be strict, so we confirm those details with you before a first visit or a move-out clean.',
      },
      {
        q: 'Why do Kingstowne townhouses take time on the stairs?',
        a: 'About seven in ten homes here are townhouses, often two or three floors joined by carpeted stairs. We vacuum each tread edge to edge and hand-wipe railings and balusters.',
      },
      {
        q: 'How do the woods and trails around Kingstowne show up indoors?',
        a: 'Many homes back onto trees and green space. Leaf litter, pollen, and yard debris collect in patio slider tracks and on the floor just inside, so we clean those tracks and mop the rear entry.',
      },
      {
        q: 'Can I book a move-out clean for a Kingstowne townhouse or condo?',
        a: 'Yes. Tell us about elevator reservations, parking, and the walkthrough date when you request a quote so the visit can be scheduled around the association rules.',
      },
    ],
  },
  springfield: {
    titleLead: 'House Cleaning in Springfield Alexandria',
    description:
      'House cleaning in Springfield Alexandria for split-levels, ranches, and townhomes. Recurring, deep, and move-out visits from Ivy Cleans. Request a quote.',
    faqs: [
      {
        q: 'Why does Springfield house cleaning start on the stairs?',
        a: 'Split-levels on these streets put a short flight of steps between nearly every floor, and those treads collect more grit than any hallway. We bring a handheld vacuum for the stairs on every visit.',
      },
      {
        q: 'How do you clean a Dutch Colonial in North Springfield or Springfield Estates?',
        a: 'Bedrooms sit upstairs under sloped ceilings, where dust settles along the knee walls. We dust those low walls and the trim around them instead of stopping at eye level.',
      },
      {
        q: 'Do Springfield townhomes need a different plan than the older ranches?',
        a: 'Yes. Townhomes around Cardinal Forest and West Springfield run two or three narrow floors, with a stair rail to wipe on every trip and a lower level that often opens onto the back patio. We work from the top floor down.',
      },
      {
        q: 'Why do Springfield lower levels stay damp?',
        a: 'Partly below-grade rooms hold summer humidity longer. We check grout and shower glass in those downstairs baths and wipe AC vents that gather dust while the system runs.',
      },
    ],
  },
  arlington: {
    titleLead: 'House Cleaning in Arlington Alexandria',
    description:
      'House cleaning in Arlington for condos, apartments, and single-family homes near Alexandria. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'Do you clean Arlington condos and high-rise apartments?',
        a: 'Yes. Many Arlington visits begin at a concierge desk or a garage elevator in Crystal City, Pentagon City, or National Landing. We plan the visit around building check-in and clean the rooms inside the unit.',
      },
      {
        q: 'How do older Arlington houses differ from the new builds beside them?',
        a: 'Streets in Bluemont, Brandon Village, and Lacey Forest still hold brick and frame houses from the 1930s to the 1950s, with original hardwood and older chrome. Nearby teardowns replaced by larger new builds have quartz, wide-plank floors, and more glass.',
      },
      {
        q: 'Why do wooded Arlington lots need more dusting than a riverside high-rise?',
        a: 'Tree cover swings from sparse near the Potomac to dense around the parks. Houses on wooded lots in Bluemont or Virginia Heights get leaf bits and pollen on sills and entry floors, so we spend longer on mats, tracks, and blinds there.',
      },
      {
        q: 'Can I book a move-out clean for an Arlington rental?',
        a: 'Yes. A move-out visit covers kitchens, baths, floors, and interiors after the furniture is out. Share building access notes and the lease date when you request a quote.',
      },
    ],
  },
}

export function alexandriaAreaSeo(slug: string): AlexandriaAreaSeo | undefined {
  return ALEXANDRIA_AREA_SEO[slug]
}
