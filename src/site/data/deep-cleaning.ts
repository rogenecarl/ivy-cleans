// Deep cleaning page copy. {city}/{state} tokens; whatIs.local is the one generated slot.

import type { CityContent } from '@/server/content/types'
import { sOpt, serviceSlots } from '@/server/content/slots'
import { slotLinks } from '@/server/content/links'
import { t } from '@/server/content/interpolate'
import type { ServiceContent } from './service-types'

export function deepCleaningData(c: CityContent): ServiceContent {
  return {
    meta: {
      title: t("Deep Clean {city}", c),
      description: t(
        "Deep house cleaning in {city}, {state} from Ivy Cleans. We cover grout, vents, baseboards, and buildup that a regular visit skips. Book now.",
        c
      ),
    },

    hero: {
      h1: t("Deep Cleaning {city}", c),
      paragraphs: [
        t(
          "Ivy Cleans deep cleans homes in {city} and the surrounding towns. We scrub grout, wipe baseboards and vents, degrease the kitchen, and clean the buildup a regular visit leaves behind.",
          c
        ),
        "Contact us today to book your quote.",
      ],
    },

    whatIs: {
      h2: "What is Deep House Cleaning?",
      // static and canonical in every city; the per-city part is whatIs.local
      text: "A deep clean is the visit that gets to everything a regular clean walks past. We pull out what moves and clean behind it, wipe down baseboards, door frames, switch plates and the tops of cabinets, scrub the grout, degrease the range hood and the inside of the oven, and get the buildup off shower glass and around the taps. Vents and ceiling fans get dusted, and blinds and window tracks get done rather than skipped. It takes longer than a standard visit because it’s doing the work a standard visit isn’t for: the dirt that has settled in over months, not the week’s mess.",
      image: "/images/deep-img1.jpg",
      local: sOpt(c, serviceSlots('deep-cleaning')[0]),
      localLinks: slotLinks(c, serviceSlots('deep-cleaning')[0]),
    },

    // Benefits right-column image (2c321bb)
    benefitsBgImage: "/images/deep-bg4.jpg",

    benefits: {
      h2: t("Benefits of Deep Cleaning {city}", c),
      intro: [
        "A deep clean is for the dirt a weekly wipe does not reach. We scrub grout, clean behind and under furniture that moves, and take the grease off the range hood, oven, and backsplash.",
        "Bathrooms get the same pass: shower glass, taps, grout, and the corners where soap film sits. Vents, ceiling fans, blinds, and window tracks get wiped so dust does not keep falling back onto the rooms below.",
      ],
      listIntro: t("A deep clean in {city} covers work like this:", c),
      items: [
        "Scrubbing grout, shower glass, and bathroom fixtures",
        "Wiping baseboards, door frames, switch plates, and cabinet tops",
        "Degreasing the range hood, oven, and kitchen surfaces",
        "Dusting vents, ceiling fans, blinds, and window tracks",
        "Cleaning floors, including edges and transitions a mop often misses",
      ],
      outro:
        "We use cleaning products that are safe around kids and pets. Tell us about any surfaces that need a gentler hand, and we will work those by hand.",
    },

    services: {
      h2: t("Deep Cleaning Services {city}", c),
      image: "/images/deep-img2.jpg",
      listIntro: t("Our deep cleaning services in {city} include:", c),
      items: [
        "Thorough cleaning of all surfaces, including countertops, cabinets, and furniture",
        "Cleaning of floors, carpets, and rugs",
        "Scrubbing and disinfecting of bathrooms, including toilets, sinks, and showers",
        "Cleaning and disinfecting of kitchen appliances, including stoves, ovens, and refrigerators",
        "Dusting and cleaning of all surfaces, including baseboards, light fixtures, and ceiling fans",
        "Removal of trash and recycling",
      ],
      note: t(
        "Homes in {city} differ in size, flooring, and how long it has been since the last deep clean. We match the visit to the house in front of us.",
        c
      ),
      contact: t("Contact us today to book a deep clean in {city}.", c),
    },

    // live linked one item to an ivycleans.com post no tenant serves; unlinked (no link may leave the tenant)
    servicesLinkHref: "",
    servicesLinkedItemIndex: -1,

    whyChoose: {
      h2: t("Why Choose Ivy Cleans for Deep Cleaning {city}?", c),
      paragraphs: [
        t(
          "Ivy Cleans deep cleans houses in {city}. We work through the rooms in order, clean the surfaces on the checklist, and tell you if a stain or hard-water film will not come out.",
          c
        ),
        "We bring our own products and equipment. You get a clear scope before we start, and we stick to it.",
      ],
      listIntro: "Here is a brief list of our best qualities:",
      qualities: [
        {
          title: "Attention to Detail",
          text: t(
            "We clean the spots a quick pass skips in {city} homes: grout lines, fan blades, the tops of door frames, and the track under a sliding door.",
            c
          ),
          icon: "/images/deep-icon1.png",
          width: 86,
          height: 86,
        },
        {
          title: "Safety",
          text: "Cleaners are screened before they enter a home. We treat furniture, finishes, and belongings with care, and we ask before moving anything fragile.",
          icon: "/images/deep-icon2.png",
          width: 82,
          height: 82,
        },
        {
          title: "On-time",
          text: t(
            "We arrive in the window we booked and work through the house without rushing the detail work. If the visit needs a different day in {city}, we reschedule with you.",
            c
          ),
          icon: "/images/deep-icon3.png",
          width: 88,
          height: 88,
        },
        {
          title: "Results",
          text: t(
            "We walk the house before we leave a deep clean in {city}. If a listed item was missed, we come back and finish it.",
            c
          ),
          icon: "/images/deep-icon4.png",
          width: 88,
          height: 88,
        },
      ],
      closing: t(
        "If your {city} home needs grout, vents, baseboards, and kitchen grease taken care of in one visit, book a deep clean with Ivy Cleans.",
        c
      ),
      contact:
        "Contact us today to schedule your deep cleaning appointment.",
    },
  };
}
