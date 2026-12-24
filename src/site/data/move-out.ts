// Move-out page copy. {city}/{state} tokens; local is the optional generated slot.

import type { CityContent, SlotLink } from '@/server/content/types'
import { sOpt, serviceSlots } from '@/server/content/slots'
import { slotLinks } from '@/server/content/links'
import { t } from '@/server/content/interpolate'

export type MoveOutQuality = {
  title: string;
  text: string;
  icon: string;
  width: number;
  height: number;
  alt: string;
};

export type MoveOutData = {
  moveOutMeta: { title: string; description: string };
  moveHero: { h1: string; paragraphs: string[] };
  whyMoveOut: {
    h2: string;
    row1: { image: string; paragraphs: string[]; local?: string; localLinks?: SlotLink[] };
    row2: { paragraphs: string[]; image: string };
  };
  included: { h2: string; items: string[] };
  whyIvy: {
    h2: string;
    intro: string;
    qualities: MoveOutQuality[];
    image: string;
  };
  cost: { h2: string; paragraphs: string[] };
};

export function moveOutData(c: CityContent): MoveOutData {
  return {
    moveOutMeta: {
      title: t("{city} Move Out Cleaning Services - Ivy Cleans", c),
      description: t(
        "Move-out cleaning in {city}, {state} from Ivy Cleans. We clean kitchens, baths, floors, and interiors so the home is ready for the next occupant.",
        c
      ),
    },

    moveHero: {
      h1: t("{city} Move Out Cleaning Services", c),
      paragraphs: [
        t(
          "Move-out cleaning in {city} is the last clean before you hand the keys back. We clean kitchens, bathrooms, floors, and interiors after the furniture is out.",
          c
        ),
        "The visit covers cabinets, appliances, baseboards, doors, window tracks, and the bathrooms a walkthrough looks at first.",
        t(
          "Book it in {city} for a rental turnover, a sale, or the day you move into a house that needs a full clean before your things arrive.",
          c
        ),
      ],
    },

    whyMoveOut: {
      h2: t("Move out cleaning {city}", c),
      row1: {
        image: "/images/out-img1.jpg",
        paragraphs: [
          t(
            "A move-out clean in {city} leaves the house ready for the next occupant. Empty rooms show dust on baseboards, grease in the oven, and film on shower glass that furniture used to hide.",
            c
          ),
          "We clean the kitchen and baths thoroughly, wipe doors and trim, and vacuum and mop the floors so the place is ready for a walkthrough or a new set of keys.",
        ],
        local: sOpt(c, serviceSlots('move-in-move-out-cleaning')[0]),
        localLinks: slotLinks(c, serviceSlots('move-in-move-out-cleaning')[0]),
      },
      row2: {
        paragraphs: [
          "Renters use this visit before a landlord inspection. Owners use it before listing photos or before moving into a newly purchased home.",
          t(
            "Ivy Cleans handles the move-out cleaning in {city} so you can spend the day on the move itself.",
            c
          ),
        ],
        image: "/images/out-img2.jpg",
      },
    },

    included: {
      h2: "What services are included in a move-out cleaning?",
      items: [
        "Dusting and wiping all surfaces, including countertops, cabinets, and appliances",
        "Cleaning the floors, including vacuuming and mopping",
        "Removing cobwebs",
        "Cleaning bathrooms, including the shower, sink, and toilet",
        "Emptying all trash cans and disposing of trash",
        "Cleaning the kitchen, including the stove, oven, refrigerator, and dishwasher",
        "Cleaning the windows, window sills, and tracks",
        "Cleaning all mirrors",
        "Cleaning all light fixtures and switches",
        "Cleaning all baseboards and moldings",
        "Cleaning all doors and door frames",
      ],
    },

    whyIvy: {
      h2: t("Move out cleaning service in {city}", c),
      intro: t(
        "A move-out clean in {city} follows a room-by-room checklist so cabinets, appliances, baths, and floors get the same pass in every house.",
        c
      ),
      qualities: [
        {
          title: "Attention to Detail",
          text: "We clean inside cabinets and drawers, wipe the oven and fridge, and take dust off baseboards, door frames, and window tracks.",
          icon: "/images/service-icon1.png",
          width: 86,
          height: 86,
          alt: "",
        },
        {
          title: "Expertise",
          text: t(
            "Move-out work in {city} is mostly kitchens, baths, and floors after the furniture is gone. We clean those rooms in order so grease, soap film, and grit come off before the walkthrough.",
            c
          ),
          icon: "/images/service-icon3.png",
          width: 87,
          height: 87,
          alt: "",
        },
        {
          title: "Industry experience",
          text: "Empty houses show what furniture hid: crumbs in cabinet corners, dust on closet shelves, and soap film on shower glass. Those are the spots this visit is for.",
          icon: "/images/out-icon1.png",
          width: 87,
          height: 87,
          alt: "",
        },
        {
          title: "Effective communication",
          text: "Tell us the move-out date, whether the house will be empty, and any rooms that need extra time. We confirm the scope before the visit and update you if something on site changes the work.",
          icon: "/images/out-icon2.png",
          width: 87,
          height: 79,
          alt: "",
        },
        {
          title: "High-quality results",
          text: "We walk the house before we leave. If a listed item was missed, we come back and finish it so the home is ready for the next occupant.",
          icon: "/images/out-icon3.png",
          width: 88,
          height: 88,
          alt: "In this image we explain what are the things you would like to ask your cleaning service provider",
        },
      ],
      image: "/images/out-img3.jpg",
    },

    cost: {
      h2: "How much does a move-out cleaning cost?",
      paragraphs: [
        "Price depends on the size of the home and how dirty it is when we arrive. A small apartment with regular upkeep takes less time than a large house that has gone months without a deep clean.",
        "Empty rooms are faster to clean than furnished ones, but ovens, grout, and window tracks still take the same care.",
        "Call for a quote. We will ask for the bedroom and bathroom count, the flooring, and whether the house will be empty.",
        t(
          "Schedule your {city} move-out clean and we will leave the kitchens, baths, and floors ready for the next occupant.",
          c
        ),
      ],
    },
  };
}
