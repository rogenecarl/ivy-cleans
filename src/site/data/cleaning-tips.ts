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


const FRISCO_FAQS: GuideFaq[] = [
  {
    "q": "When does pollen get into Frisco homes?",
    "a": "Mountain cedar pollen starts in mid-December and lasts through February. Tree pollen follows from March through May, grass pollen runs from April through September, and ragweed lasts from August into November. Wipe sills, blinds, and reachable fan blades with a damp microfiber cloth, starting high and working down."
  },
  {
    "q": "How do I remove hard-water spots from Frisco shower glass?",
    "a": "Wipe shower glass and faucets dry after use to keep new mineral spots from forming. For existing spots, use a cleaner labeled for that surface and test it on a small hidden area. Avoid vinegar and other acids on natural stone, and never mix cleaning products."
  },
  {
    "q": "How can I keep Frisco bathrooms from getting mildew?",
    "a": "Frisco's humid air slows drying in every season. Run the bathroom fan during and after a shower, wipe water from the door tracks, and hang towels where they can dry. Clean soap film off grout before it builds into a thicker layer."
  },
  {
    "q": "What is the best way to clean Frisco clay mud off floors?",
    "a": "Put a mat outside and inside the front door, back door, and garage entry. Let wet clay mud dry on hard floors, then vacuum it up before damp mopping so you do not smear it. Vacuum carpeted stairs and landings after the entry floors."
  },
  {
    "q": "How do I deal with construction dust in a Frisco home?",
    "a": "Use a damp microfiber cloth or a vacuum instead of a dry feather duster, which puts fine dust back into the air. Check window tracks, baseboards, and return vent covers. If the dust came from a remodel, wait until the contractors finish sanding and painting before booking a full clean."
  },
  {
    "q": "Which Ivy Cleans visit should I book for my Frisco home?",
    "a": "Choose standard cleaning for weekly, biweekly, or monthly upkeep. Choose deep cleaning when dust, grout buildup, or hard-water spots have accumulated. Choose move-in or move-out cleaning for an empty home. Ivy Cleans cleans homes only, and every visit gets a free quote."
  }
]

function friscoGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: "Frisco Cleaning Tips for Pollen and Hard Water | Ivy Cleans",
      description: "Frisco home cleaning tips for cedar pollen, hard-water spots, humid bathrooms, and black clay mud, plus which Ivy Cleans visit fits each cleaning job.",
    },
    h1: "Frisco Cleaning Tips for Pollen and Hard Water",
    eyebrow: 'LOCAL GUIDE',
    intro: "Frisco homes collect pollen for much of the year, and hard water leaves spots on glass and faucets between cleanings. This guide explains what to clean in each season and when to book Ivy Cleans for help.",
    hubLead: "For Frisco pollen, hard water, and clay mud",
    faqs: FRISCO_FAQS,
    links: [
      { label: 'Standard cleaning for weekly pollen and dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale and shower grout', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Frisco house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Frisco cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const DOWNERS_GROVE_FAQS: GuideFaq[] = [
  {
    q: 'How do I remove white winter road salt haze from Downers Grove hardwood and tile?',
    a: 'DuPage County snowmelt brings calcium and sodium chloride into foyers and garage entries from November through March. Vacuum dry salt crystals first so they do not scratch wood finishes, then damp-wipe with a neutral floor cleaner and clean water before the chalky residue sets.',
  },
  {
    q: 'Why do Downers Grove basements smell musty in summer?',
    a: 'Glacial clay soil holds moisture against foundation walls, and humid Illinois summers keep lower levels damp. Wipe baseboards, vents, and the floor around sump pumps and laundry areas regularly, run a dehumidifier, and keep air circulating so mildew does not settle into carpet or drywall.',
  },
  {
    q: 'Why does Lake Michigan tap water still leave spots on shower glass and faucets?',
    a: 'Downers Grove receives Lake Michigan water through the DuPage Water Commission at roughly 7 to 8 grains per gallon. That moderate hardness dries into chalky rings on chrome taps, stainless sinks, and frameless shower glass. Squeegeeing glass after showers and descaling weekly keeps buildup from hardening.',
  },
  {
    q: 'How should I clean vintage Sears catalog homes and pre-1980 trim without damage?',
    a: 'Nearly 150 Sears catalog homes and many pre-1980 ranches still have original plaster walls, painted millwork, and vintage bathroom tile. Skip abrasive pads and harsh solvents; hand-dust trim with soft microfiber and use gentle, surface-safe cleaners on older tile and enamel.',
  },
  {
    q: 'When does spring tree pollen coat Downers Grove windowsills?',
    a: 'Oak, maple, and birch pollen peaks in late April and May across tree-lined DuPage neighborhoods. Wipe sills, screens, blinds, and reachable ceiling fans with a damp microfiber cloth instead of a dry duster so fine pollen does not float back into the room.',
  },
  {
    q: 'Which Ivy Cleans visit fits my Downers Grove home?',
    a: 'A standard cleaning keeps weekly salt grit, oak pollen, and moderate hard-water spots in check. Choose a deep cleaning when basement baseboards, shower glass scale, or older trim need extra attention, or book post-construction cleaning after a remodel. We clean residential homes only and quote every job to the house.',
  },
]

function downersGroveGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Downers Grove Cleaning Tips: Salt, Clay & Hard Water',
      description:
        'How winter road salt, glacial-clay basement humidity, Lake Michigan hard water, and May pollen affect Downers Grove homes, and which visit helps.',
    },
    h1: 'Downers Grove Cleaning Tips: Salt, Clay & Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Downers Grove homes face winter road salt tracked into foyers, damp glacial-clay basements, moderately hard Lake Michigan water, and heavy May tree pollen. Pre-1980 ranches and Sears catalog homes also need gentle care on original plaster and trim. This guide answers the questions local homeowners ask most and points you to the right residential visit.',
    hubLead: 'For road salt, damp basements, hard water, and older homes',
    faqs: DOWNERS_GROVE_FAQS,
    links: [
      { label: 'Standard cleaning for weekly salt, pollen, and dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for basements, trim, and hard-water scale', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Downers Grove house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Downers Grove cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const CASTLE_ROCK_FAQS: GuideFaq[] = [
  {
    q: 'Why does dust come back so fast in Castle Rock homes?',
    a: 'Castle Rock sits at 6,224 feet on the Palmer Divide, where dry Front Range wind blows fine dirt off open space and active residential construction sites. In winter, indoor humidity often drops below 15 percent without a humidifier, so static electricity pulls dust straight onto blinds, wood trim, ceiling fans, and electronics. Wiping high surfaces with damp microfiber and vacuuming with a HEPA filter keeps that fine grit from resettling.',
  },
  {
    q: 'How do I remove winter road salt and spring clay mud from Castle Rock floors?',
    a: 'Winter de-icer and sand ride in from driveways and garages onto entry tile, hardwood, and walk-out basement stairs, drying into a white chalky film. When April and May swing from 70-degree afternoons to wet snowstorms in the same week, yards turn into sticky Douglas County clay mud. Dry-vacuum the grit first so it does not scratch the finish, then damp-mop entry tile with a neutral cleaner rather than flooding wood seams.',
  },
  {
    q: 'Why does Castle Rock water leave white spots on shower glass and chrome?',
    a: 'Castle Rock municipal water carries dissolved calcium and magnesium, officially rated moderately hard to hard at 6.6 to 10.8 grains per gallon, with some neighborhoods such as The Meadows and private wells in Larkspur and Sedalia testing higher. Dry altitude air evaporates droplets quickly and bakes mineral rings onto frameless shower glass, faucets, and dark tile. Soap alone will not lift scale; fixtures need a dedicated descaling step and a quick squeegee habit between visits.',
  },
  {
    q: 'When is pollen season worst for Castle Rock households?',
    a: 'Spring brings cottonwood and native grass pollen across Douglas County, while ponderosa pines in Castle Pines, Larkspur, and Franktown shed needles and sticky sap through much of the year. Fine pollen drifts through window screens and patio sliders, packing into window tracks, sills, and ceiling fan blades. Vacuuming tracks with a crevice attachment and running a HEPA-filtered vacuum helps allergy-sensitive homes stay ahead of the buildup.',
  },
  {
    q: 'Why does dust keep reappearing along baseboards in newer Castle Rock subdivisions?',
    a: 'More than 70 percent of Castle Rock homes were built since 2000 over Douglas County expansive clay soil, which swells and shrinks with seasonal moisture. Small slab and foundation shifts create hairline gaps between baseboards and flooring where fine dust collects and works back out. Running a crevice tool along wall-floor joints during regular cleanings removes trapped grit that a standard mop pushes deeper.',
  },
  {
    q: 'How should I clean up new-build or renovation dust in Crystal Valley Ranch and The Meadows?',
    a: 'Drywall dust and fine construction grit settle inside return vents, above kitchen cabinets, on light fixtures, and in window tracks long after contractors leave. Wiping vents and tracks before vacuuming the room only spreads the dust again. Start high with dry and damp microfiber, finish with a HEPA vacuum, and descale brand-new shower glass that trade crews rinsed with hard tap water.',
  },
  {
    q: 'What does summer wildfire smoke leave inside a Castle Rock house?',
    a: 'From June through September, drifting Front Range wildfire smoke can leave a faint ash haze on windowpanes, sills, and flat horizontal surfaces even when windows stay shut. The strong sun at elevation highlights streaks on large glass expanses. Wipe sills and flat surfaces with a damp microfiber cloth, clean interior glass and tracks, and check HVAC filters after smoky weeks.',
  },
  {
    q: 'Should I book standard cleaning or deep cleaning for a Castle Rock home?',
    a: 'Book deep cleaning when hard-water scale has built up on shower glass, baseboards and window tracks hold packed grit, or the home has not had a detailed clean in several months. Once the heavy mineral film and high-surface dust are cleared, weekly, biweekly, or monthly standard cleaning keeps kitchens, baths, and entry floors under control year-round.',
  },
]

function castleRockGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Castle Rock Cleaning Tips for Dust, Salt, and Hard Water',
      description:
        'How Front Range dust, winter road salt, Castle Rock hard water, and spring pollen affect local homes, and which house cleaning visit helps.',
    },
    h1: 'Castle Rock Cleaning Tips for Dust, Salt, and Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Castle Rock homes deal with 6,224-foot dry winter air, Front Range wind dust, winter road salt, hard municipal and well water, and spring cottonwood and pine pollen. New residential construction adds fine grit in growing neighborhoods. This guide answers the questions local homeowners ask most, then points you to the cleaning visit that fits.',
    hubLead: 'For Front Range dust, road salt, hard water, and pollen',
    faqs: CASTLE_ROCK_FAQS,
    links: [
      { label: 'Standard cleaning for weekly dust and entry floors', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale and window tracks', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Castle Rock house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Castle Rock cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const RIO_RANCHO_FAQS: GuideFaq[] = [
  {
    "q": "Why does fine dust return so fast in Rio Rancho homes from March through May?",
    "a": "Spring winds cross the open West Mesa unbroken and lift fine sand off graded lots and xeriscape yards. That grit slips past door sweeps and window seals onto sills, blinds, ceiling fans, and HVAC returns. Vacuuming slider tracks dry before wiping keeps the sand from turning into paste."
  },
  {
    "q": "Why does Rio Rancho tap water leave white scale on shower glass and faucets?",
    "a": "Rio Rancho pulls drinking water from deep wells averaging around 14 grains per gallon of dissolved minerals. In dry high-desert air, droplets evaporate fast and leave chalky white scale on glass, shower heads, and sink rims. Ordinary glass cleaner smears mineral scale; a descaler breaks it down."
  },
  {
    "q": "When do juniper pollen and cottonwood fluff affect Rio Rancho and valley homes?",
    "a": "Juniper pollen picks up in late winter and rides indoors alongside early spring wind. Closer to the Rio Grande bosque in Corrales and Los Ranchos, cottonwood fluff arrives in late spring and packs into window screens and porches. Top-to-bottom dusting from fans down keeps pollen off freshly wiped surfaces."
  },
  {
    "q": "How do evaporative (swamp) coolers change indoor house cleaning in Rio Rancho?",
    "a": "Swamp coolers pull outside air straight through the house, bringing in fine mesa dust and leaving mineral streaks near cooler vents and cracked window tracks. Wiping vent grilles, window frames, and nearby sills regularly stops that buildup from setting into paint and trim."
  },
  {
    "q": "How should Rio Rancho homeowners handle August monsoon mud on tile and Saltillo floors?",
    "a": "Summer monsoon rain turns gravel and sandy walks into fine mud that settles deep into porcelain, brick, and Saltillo grout lines. Vacuuming dry grit out of corners and grout joints before damp mopping prevents dirty water from dulling the tile."
  },
  {
    "q": "Which Ivy Cleans visit helps with West Mesa dust, hard water, and monsoon grit?",
    "a": "Standard cleaning keeps weekly or biweekly dust, pollen, and bathroom scale under control. Deep cleaning is the right first visit when grout, window tracks, vents, and shower glass have months of buildup. Move-in or move-out cleaning covers empty cabinets, appliances, and floors before a walkthrough. We clean homes only, and every visit is quoted."
  }
]

function rioRanchoGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: "Rio Rancho Cleaning Tips for Dust & Hard Water",
      description: "How West Mesa spring wind, 14-grain well water, juniper pollen, and monsoon mud affect Rio Rancho homes, plus which cleaning visit helps. Read the guide.",
    },
    h1: "Rio Rancho Cleaning Tips for Dust, Hard Water, Pollen",
    eyebrow: 'LOCAL GUIDE',
    intro: "Rio Rancho homes deal with March through May West Mesa windstorms, 14-grain deep-well hard water, late-winter juniper pollen, and August monsoon mud. Homes with evaporative coolers or adobe details add extra surfaces that trap fine grit. This guide answers the questions our crew hears from local households and points you to the residential visit that fits.",
    hubLead: "For West Mesa dust, 14-grain hard water, juniper pollen, and monsoon mud",
    faqs: RIO_RANCHO_FAQS,
    links: [
      { label: 'Standard cleaning for weekly West Mesa dust and hard water', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for grout, tracks, vents, and shower scale', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Rio Rancho house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Rio Rancho cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}

//


const QUEEN_CREEK_FAQS: GuideFaq[] = [
  {
    q: 'Why does Queen Creek water leave white spots on shower glass and faucets?',
    a: 'Town of Queen Creek water hardness runs roughly 6 to 17 grains per gallon, carrying dissolved calcium and magnesium that dry into a chalky film on shower glass, chrome taps, and drains within days. Sprinklers leave the same white scale on lower patio sliders. Standard glass cleaner smears mineral buildup; an acid-safe descaler applied routinely lifts it before it etches the glass.',
  },
  {
    q: 'How do monsoon haboob dust storms affect indoor cleaning in Queen Creek?',
    a: 'From mid-June through September, monsoon haboobs push fine desert dust through door seals, sliding tracks, and attic vents overnight. Once inside, year-round air conditioning recirculates that dust onto ceiling fan blades, shutters, blinds, and return vents. Starting high on fans and sills before vacuuming floors stops grit from resettling.',
  },
  {
    q: 'Why does wood-look plank tile grout turn gray or hazy in East Valley homes?',
    a: 'Many Queen Creek homes built in the 2000s and 2010s have wood-look plank tile across main living areas. Mopping with untreated hard tap water leaves behind a dull mineral residue that settles into textured grout lines along with tracked-in desert sand. Rinsing with clean water and scrubbing grout joints restores the floor without damaging the tile.',
  },
  {
    q: 'How can I keep desert dust and hard-water spots down between visits?',
    a: 'Squeegee shower glass after use, wipe standing water off dark faucets, and replace HVAC filters more often during spring wind and summer monsoon months. Use washable walk-off mats at garage and patio doors so gravel grit and backyard dust stay off main tile floors.',
  },
  {
    q: 'What should gated or HOA homeowners prepare before a cleaning visit?',
    a: 'Communities like Encanterra, Sun Lakes, and gated Gilbert subdivisions require guardhouse clearance or entry codes. Sharing gate instructions when you book lets our crew head straight to your door at your appointment time without delays at the entrance.',
  },
  {
    q: 'Which Ivy Cleans visit fits desert dust, hard water, and grout buildup?',
    a: 'A standard cleaning keeps weekly dust, floor grit, and light bathroom scale under control. A deep cleaning is the better starting point when shower glass, window tracks, blinds, ceiling fans, and tile grout have months of buildup. Move-out or post-construction cleaning covers empty homes and remodel dust. We clean residential homes only and quote every visit for the home.',
  },
]

function queenCreekGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Queen Creek Cleaning Tips: Dust, Hard Water & Tile',
      description:
        'How monsoon haboob dust, East Valley hard water, and plank tile grout affect Queen Creek homes, and which house cleaning visit helps. Read the guide.',
    },
    h1: 'Queen Creek Cleaning Tips: Dust, Hard Water & Tile',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Queen Creek homes deal with very hard East Valley tap water, summer monsoon haboob dust, fine desert grit from gravel yards and nearby construction, and mineral haze in wood-look plank tile grout. This guide answers the questions local homeowners ask most, then points you to the residential cleaning visit that matches the job.',
    hubLead: 'For monsoon dust, hard water, plank tile, and desert grit',
    faqs: QUEEN_CREEK_FAQS,
    links: [
      { label: 'Standard cleaning for weekly desert dust and hard water', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale, tracks, and grout', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Queen Creek house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Queen Creek cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const MCKINNEY_FAQS: GuideFaq[] = [
  {
    q: 'Why does fine dust keep showing up along baseboards in McKinney homes?',
    a: 'McKinney sits on expansive Blackland Prairie clay that swells after rain and shrinks in dry summer heat. Because most local houses rest on concrete slab foundations, that seasonal shift works fine drywall dust and grout grit into corners, door frames, and the seam where baseboards meet the floor. A quick vacuum pass skims past that seam, so wiping baseboards and thresholds by hand in late summer and fall keeps the grit from building up.',
  },
  {
    q: 'When is pollen season worst inside McKinney homes?',
    a: 'McKinney has overlapping pollen nearly year-round: mountain cedar runs from December through February, oak, elm, and ash peak in March and April, and grass and ragweed carry through November. With air conditioning cycling for months behind closed windows, pollen settles on window sills, blinds, ceiling fan blades, and return vents. Wipe those surfaces with a damp microfiber cloth rather than a dry duster, which only sends pollen back into the room.',
  },
  {
    q: 'Why does McKinney tap water leave white spots on shower glass and faucets?',
    a: 'McKinney receives treated surface water through the North Texas Municipal Water District, which runs moderately hard to very hard (roughly 96 to 200 mg/L). Dissolved calcium and magnesium dry into a chalky film on frameless shower doors, dark tile, and matte fixtures, and lawn sprinklers leave the same mineral haze on lower windows. In neighboring Fairview, private well water can leave even heavier scale. Squeegeeing shower glass after use and using a non-abrasive descaler stops crust from etching the glass.',
  },
  {
    q: 'How does McKinney summer humidity cause shower mildew?',
    a: 'From May through September, relative humidity in McKinney averages 59% to 76%, with May being both the wettest and most humid month. Windowless guest and apartment bathrooms stay damp for hours after a shower, giving soap scum and mildew a head start on grout lines and door tracks. Run the exhaust fan during and for 20 minutes after every shower, leave the door cracked so air moves, and schedule a full grout scrub during drier fall or winter months when tile dries completely.',
  },
  {
    q: 'How do I deal with black clay mud tracked indoors after McKinney storms?',
    a: 'McKinney averages about 40 inches of rain a year, and wet Blackland Prairie clay sticks to shoes and dog paws before drying into a dark powder that works deep into carpet pile and entry rugs. Place heavy-duty scraper mats outside and washable runners inside garage and porch entries, let wet clay dry before vacuuming so it does not smear into fibers, and vacuum entryways slowly along edges and stairs.',
  },
  {
    q: 'Why do new builds in Trinity Falls, Melissa, and Craig Ranch stay dusty after move-in?',
    a: 'Active framing and grading on nearby lots send disturbed clay, cement, and sawdust through entries and open garage doors, while sheetrock dust from construction lingers inside HVAC return ducts, cabinets, and window tracks for months after closing. Swap HVAC filters more often during your first year, damp-wipe vent covers and window channels, and book a top-to-bottom post-construction or move-in clean before unpacking.',
  },
  {
    q: 'Which house cleaning visit matches my McKinney home?',
    a: 'Book standard cleaning on a weekly, biweekly, or monthly schedule to stay ahead of year-round pollen, clay dust, and everyday kitchen and bath upkeep. Choose deep cleaning when hard-water scale, shower grout mildew, or baseboard grit has built up, or move-in and post-construction cleaning for a newly built or recently remodeled home. Request a free quote online or call (972) 435-9239 and we will match the visit to your home.',
  },
]

function mckinneyGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'McKinney Cleaning Tips for Clay, Pollen, Hard Water',
      description:
        'How Blackland Prairie clay, year-round pollen, hard water, and summer humidity affect McKinney homes, and which house cleaning visit helps. Read now.',
    },
    h1: 'McKinney Cleaning Tips for Clay, Pollen, Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'McKinney homes deal with expansive Blackland Prairie clay dust, overlapping pollen almost every month, moderately hard to very hard tap water, and sticky May-through-September humidity. Active new construction in Trinity Falls, Melissa, and Craig Ranch adds drywall grit, while older cottages around Historic Downtown McKinney need gentle care on original trim and floors. This guide answers the questions local homeowners ask most and points you to the right residential cleaning visit.',
    hubLead: 'For Blackland Prairie clay, pollen, hard water, and summer humidity',
    faqs: MCKINNEY_FAQS,
    links: [
      { label: 'Standard cleaning for weekly pollen and clay dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale and shower grout', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare McKinney house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a McKinney house cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const GOODYEAR_FAQS: GuideFaq[] = [
  {
    q: 'Why does fine desert dust come back so fast in Goodyear homes?',
    a: 'Goodyear sits in the dry West Valley surrounded by desert soil, gravel yards, and active new construction. Fine silt slips past door sweeps and window seals daily, and air conditioning running most of the year keeps moving it onto blinds, ceiling fans, and return vents. Weekly or biweekly dusting from ceiling fans down to baseboards keeps that film from resettling.',
  },
  {
    q: 'What should I clean first after a monsoon haboob in Goodyear?',
    a: 'Start with sliding patio door tracks, west-facing window sills, and entry thresholds where wind-driven dust meets monsoon rain and bakes on in the sun. Vacuum dry grit out of tracks before wiping them damp so the silt does not smear into mud, then dust ceiling fans, blinds, and AC return grilles before finishing the floors.',
  },
  {
    q: 'Why does Goodyear tap water leave white spots on shower glass and faucets?',
    a: 'Goodyear tap water carries high calcium and magnesium levels, and dry desert air evaporates water droplets quickly so mineral rings set fast on shower glass, chrome faucets, and dark tile. Plain glass cleaner only smears mineral film; a descaler made for hard-water deposits is what breaks it down without scratching the finish.',
  },
  {
    q: 'How do I keep gravel and decomposed granite grit from scratching tile floors?',
    a: 'Decomposed granite yards and desert walkways send fine pebbles indoors on shoes and pets every day. Place walk-off mats at front and patio doors, vacuum tile and grout lines with a brush-off hard-floor setting before mopping, and clear patio thresholds after windstorms so grit does not grind into tile glaze.',
  },
  {
    q: 'When do allergens and pollen build up inside Goodyear homes?',
    a: 'Dry air lets pollen travel far across the valley, with spring trees, a long grass season, and late-summer weeds all feeding indoor dust. Even though low humidity reduces mold risk, allergen-laden dust settles in HVAC vents, ceiling fans, blinds, and upholstery nearly year-round and needs routine top-down dusting.',
  },
  {
    q: 'Which Ivy Cleans visit helps with desert dust, haboob grit, and hard water?',
    a: 'Standard cleaning on a weekly or biweekly schedule keeps daily dust, floor grit, and light bathroom film under control. Deep cleaning is the right first visit when hard-water scale on shower glass, window tracks, blinds, and grout need extra descaling and detail work. Move-in, move-out, and post-construction visits cover empty or newly remodeled homes. We clean residences only.',
  },
]

function goodyearGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Goodyear Cleaning Tips: Dust, Monsoon & Hard Water',
      description:
        'How desert dust, monsoon haboobs, hard water mineral film, and gravel grit affect Goodyear, AZ homes, and which Ivy Cleans visit helps. Read the guide.',
    },
    h1: 'Goodyear Cleaning Tips: Dust, Monsoon & Hard Water',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Goodyear homes deal with daily desert dust, late-summer monsoon haboobs, calcium-heavy tap water, and gravel grit tracked in from desert yards. This guide answers the local care questions our crew of four hears most across 85338 and 85395, then points you to the residential visit that fits.',
    hubLead: 'For desert dust, monsoon haboobs, hard water, and gravel grit',
    faqs: GOODYEAR_FAQS,
    links: [
      { label: 'Standard cleaning for weekly desert dust', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for hard-water scale and tracks', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Goodyear house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a Goodyear cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}


const ROCKWALL_FAQS: GuideFaq[] = [
  {
    q: 'Why does Rockwall tap water leave white scale on shower glass and faucets so fast?',
    a: 'Rockwall tap water runs 15 to 20 grains per gallon, which is classified as very hard. Dissolved calcium and magnesium dry into chalky white spots on showerheads, faucet bases, chrome drains, and glass doors after every shower. A quick spray-and-wipe smears the minerals around; descaling treatment that sits on the fixture before scrubbing is what actually lifts the film.',
  },
  {
    q: 'How does Houston Black clay affect indoor dust and baseboards in Rockwall homes?',
    a: 'Most Rockwall homes sit on concrete slabs over Houston Black clay, a soil that swells after spring rain and shrinks during dry August heat. That seasonal movement opens hairline gaps where baseboards and door trim pull away from the wall or floor. Fine clay dust and pet hair pack into those edges where a standard vacuum pass cannot reach, so we detail trim lines by hand with a crevice tool and damp cloth.',
  },
  {
    q: 'When are oak pollen and construction dust worst in Rockwall, Fate, and Royse City?',
    a: 'Spring oak pollen peaks from March through May across Rockwall and Lake Ray Hubbard neighborhoods, coating sills, screens, and ceiling fans in fine yellow dust. Active subdivision grading in Fate, Heath, and Royse City adds dry grit year-round whenever south winds blow. Wiping high surfaces first (fans, vents, blinds) and finishing with floors keeps dust from resettling.',
  },
  {
    q: 'Why do bathrooms in Rockwall develop grout mildew even when cleaned regularly?',
    a: 'Rockwall summers pair highs near 95 degrees with 65 to 75 percent humidity, so bathrooms and lakeside condos stay damp long after a shower. Moisture lingers in grout lines, caulk seams, and glass door tracks, letting mildew and soap film take hold between visits. Running the exhaust fan for 20 minutes after showering and keeping a weekly or biweekly cleaning schedule stops buildup before it stains.',
  },
  {
    q: 'How do you handle black clay mud and lake grit at Rockwall entryways?',
    a: 'After a spring storm, wet Blackland Prairie clay sticks to shoes and paws and dries hard on foyer tile, hardwoods, and entry rugs. Dry-sweeping scratches hardwood finishes, so we vacuum loose grit first, then damp-mop with a product matched to tile, stained concrete, granite, or hardwood.',
  },
  {
    q: 'Which Ivy Cleans visit fits hard water scale, clay dust, or new-build grit?',
    a: 'A standard cleaning keeps weekly pollen, clay dust, and bathroom film from building up. A deep cleaning is the right first visit when hard-water scale, grout mildew, vents, and baseboard gaps have built up for months. Move-in, move-out, and post-construction visits handle empty homes and remodel dust. We clean residential homes only, operate daily 8:00 AM to 5:00 PM, and quote every visit for your home.',
  },
]

function rockwallGuide(c: CityContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: {
      title: 'Rockwall Cleaning Tips for Hard Water & Clay | Ivy Cleans',
      description:
        "How Rockwall's 15-20 gpg hard water, Houston Black clay, oak pollen, and 65-75% summer humidity affect local homes, and which visit helps. Read now.",
    },
    h1: 'Rockwall Cleaning Tips for Hard Water, Clay, and Pollen',
    eyebrow: 'LOCAL GUIDE',
    intro:
      'Rockwall homes deal with 15 to 20 gpg hard water, shrink-swell Houston Black clay, spring oak pollen, and humid 95-degree summers off Lake Ray Hubbard. Active new builds in Fate, Heath, and Royse City add steady drywall and grading dust. This guide answers the questions local homeowners ask most, then points you to the residential visit that solves the problem.',
    hubLead: 'For hard water scale, Houston Black clay dust, oak pollen, and summer humidity',
    faqs: ROCKWALL_FAQS,
    links: [
      { label: 'Standard cleaning for weekly dust and hard-water upkeep', href: cityHref(c, '/services/standard-cleaning') },
      { label: 'Deep cleaning for mineral scale, grout, and baseboards', href: cityHref(c, '/services/deep-cleaning') },
      { label: 'Compare Rockwall house cleaning packages', href: cityHref(c, '/cleaning-services') },
      { label: 'Request a free Rockwall cleaning quote', href: cityHref(c, '/book-now') },
    ],
  }
}

export function cityGuide(c: CityContent): CityGuide | null {
  const key = cityKeyOf(c)
  if (key === 'orlando') return orlandoGuide(c)
  if (key === 'austin') return austinGuide(c)
  if (key === 'alexandria') return alexandriaGuide(c)
  if (key === 'bowie') return bowieGuide(c)
  if (key === 'frisco') return friscoGuide(c)
  if (key === 'downers-grove') return downersGroveGuide(c)
  if (key === 'castle-rock') return castleRockGuide(c)
  if (key === 'rio-rancho') return rioRanchoGuide(c)
  if (key === 'queen-creek') return queenCreekGuide(c)
  if (key === 'mckinney') return mckinneyGuide(c)
  if (key === 'goodyear') return goodyearGuide(c)
  if (key === 'rockwall') return rockwallGuide(c)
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
