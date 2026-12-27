import type { Faq } from './faqs'

export type FriscoAreaSeo = {
  titleLead: string
  h1Place: string
  description: string
  faqs: Faq[]
}

/** Frisco area titles, unique snippets, and local FAQs. */
export const FRISCO_AREA_SEO: Record<string, FriscoAreaSeo> = {
  "plano": {
    "titleLead": "House Cleaning in Plano by Ivy Cleans Frisco",
    "h1Place": "Plano, TX",
    "description": "House cleaning in Plano from Ivy Cleans Frisco. We clean older fixtures and hard-water scale in Willow Bend, Deerfield, and Kings Gate homes.",
    "faqs": [
      {
        "q": "How do you clean older fixtures in Plano homes?",
        "a": "We use soft cloths and non-abrasive products on older faucets and tile. Tell us if your kitchen or bathroom still has its original finishes."
      },
      {
        "q": "Do you clean hard-water scale in Plano?",
        "a": "Yes. We clean mineral spots from faucets, shower glass, and tile during house cleaning visits. If a stain will not come out, we tell you."
      }
    ]
  },
  "the-colony": {
    "titleLead": "House Cleaning in The Colony by Ivy Cleans Frisco",
    "h1Place": "The Colony, TX",
    "description": "House cleaning in The Colony from Ivy Cleans Frisco. We clean Lake Lewisville waterfront homes and older houses, including damp sills and shower corners.",
    "faqs": [
      {
        "q": "Do you clean Lake Lewisville homes in The Colony?",
        "a": "Yes. We clean waterfront homes in The Colony, including homes in The Tribute and Stewart Peninsula, and pay attention to damp window sills and bathroom corners."
      },
      {
        "q": "What do you do about water stains in older Colony homes?",
        "a": "We clean around old leak stains carefully. If the stain looks like damage rather than dirt, we point it out to you."
      }
    ]
  },
  "little-elm": {
    "titleLead": "House Cleaning in Little Elm by Ivy Cleans Frisco",
    "h1Place": "Little Elm, TX",
    "description": "House cleaning in Little Elm from Ivy Cleans Frisco. We clean Paloma Creek houses and lakeside townhomes, with close attention to damp bathrooms.",
    "faqs": [
      {
        "q": "Do you clean both houses and townhomes in Little Elm?",
        "a": "Yes. We clean single-family homes in Paloma Creek and Frisco Hills as well as townhomes and apartments near the center of Little Elm."
      },
      {
        "q": "What should I include when requesting a Little Elm quote?",
        "a": "Include the number of floors, bedrooms, and bathrooms, and tell us whether you want recurring, deep, or moving cleaning."
      }
    ]
  },
  "prosper": {
    "titleLead": "House Cleaning in Prosper by Ivy Cleans Frisco",
    "h1Place": "Prosper, TX",
    "description": "House cleaning in Prosper from Ivy Cleans Frisco. We clean large Windsong Ranch and Star Trail homes, starting with mud tracked in from the entry.",
    "faqs": [
      {
        "q": "Do you clean large two-story homes in Prosper?",
        "a": "Yes. We clean two-story homes in Windsong Ranch, Star Trail, and other Prosper neighborhoods, including stairs and upstairs game rooms."
      },
      {
        "q": "Will you tell me if you notice a leak in my Prosper home?",
        "a": "Yes. If we notice a ceiling stain or water under a sink, we tell you so you can have it checked."
      }
    ]
  },
  "celina": {
    "titleLead": "House Cleaning in Celina by Ivy Cleans Frisco",
    "h1Place": "Celina, TX",
    "description": "House cleaning in Celina from Ivy Cleans Frisco. We clear construction dust and road grit from homes in Light Farms, Mustang Lakes, and Cambridge Crossing.",
    "faqs": [
      {
        "q": "Can you clean a newly built home in Celina?",
        "a": "Yes. Book post-construction cleaning after the builders finish. We remove dust from cabinets, window tracks, vent covers, and floors."
      },
      {
        "q": "How often should I clean a Celina home near construction?",
        "a": "Weekly or biweekly cleaning helps if nearby building work leaves dust and grit at your doors. You can also book a single visit."
      }
    ]
  },
  "mckinney": {
    "titleLead": "House Cleaning in McKinney by Ivy Cleans Frisco",
    "h1Place": "McKinney, TX",
    "description": "House cleaning in McKinney from Ivy Cleans Frisco. We use gentle cleaners on older trim near downtown and clear builder dust from newer Painted Tree homes.",
    "faqs": [
      {
        "q": "Do you clean older homes near downtown McKinney?",
        "a": "Yes. We use pH-neutral cleaner and soft cloths on original wood trim and older finishes."
      },
      {
        "q": "Do you clean newer McKinney homes too?",
        "a": "Yes. We clean newer homes in areas such as Painted Tree, including dust left in cabinet tracks and window channels."
      }
    ]
  },
  "allen": {
    "titleLead": "House Cleaning in Allen by Ivy Cleans Frisco",
    "h1Place": "Allen, TX",
    "description": "House cleaning in Allen from Ivy Cleans Frisco. We clean older tile and grout east of Highway 75 and larger homes in Twin Creeks and StarCreek.",
    "faqs": [
      {
        "q": "Do you clean Allen homes on both sides of Highway 75?",
        "a": "Yes. We clean older homes east of Highway 75 and homes west of it in Twin Creeks, StarCreek, and Watters Crossing."
      },
      {
        "q": "How do you clean older grout in Allen?",
        "a": "We scrub the grout with products suited to the tile and avoid abrasive pads on older finishes."
      }
    ]
  },
  "stonebriar-district": {
    "titleLead": "Stonebriar District House Cleaning, Frisco",
    "h1Place": "Stonebriar District, Frisco",
    "description": "House cleaning in Frisco's Stonebriar District. We arrange access at gated communities and clean townhomes and larger homes around Stonebriar Village.",
    "faqs": [
      {
        "q": "How does Ivy Cleans enter gated Stonebriar communities?",
        "a": "We confirm your community's gate code or guard check-in process with you before the visit."
      },
      {
        "q": "Do you clean Stonebriar townhomes as well as large houses?",
        "a": "Yes. We clean townhomes and larger houses in Stonebriar District. Include the bedroom and bathroom count when you request a quote."
      }
    ]
  }
}

export function friscoAreaSeo(slug: string): FriscoAreaSeo | undefined {
  return FRISCO_AREA_SEO[slug]
}
