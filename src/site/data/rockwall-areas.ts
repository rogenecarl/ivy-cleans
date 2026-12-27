// Save as src/site/data/rockwall-areas.ts and wire isRockwall(c) in src/site/data/clone-city.ts and src/site/data/suburb.ts
import type { Faq } from './faqs'

export type RockwallAreaSeo = {
  titleLead: string
  h1Place: string
  description: string
  faqs: Faq[]
}

export const ROCKWALL_AREA_SEO: Record<string, RockwallAreaSeo> = {
  heath: {
    titleLead: 'House Cleaning in Heath, TX',
    h1Place: 'Heath, TX',
    description:
      'Residential house cleaning in Heath, TX for Buffalo Creek, Ridge Lakes, and Heath Golf & Yacht Club homes. Recurring, deep, and move-out quotes.',
    faqs: [
      {
        q: 'How do your crews handle gated communities and HOA rules in Heath?',
        a: 'Before your appointment, we confirm gate codes, guest-list names, and HOA service-vehicle windows for communities like Heath Golf & Yacht Club and Stoneleigh so arrival stays smooth.',
      },
      {
        q: 'Do you clean large acreage homes in Buffalo Creek and Ridge Lakes?',
        a: 'Yes. We quote every Heath home by square footage, layout, and condition, with extra attention to entryways, mudrooms, and sills where mature tree canopies drop pollen and leaf grit.',
      },
      {
        q: 'Can you remove construction dust after a new lakefront build in Heath?',
        a: 'Yes. Our post-construction cleaning clears drywall dust from vents, cabinets, trim gaps, and interior glass, and descales new fixtures spotted during plumbing tests.',
      },
      {
        q: 'How do I get a house cleaning quote in Heath, TX?',
        a: 'Request a free residential quote online at /book-now or call (972) 435-9262 daily between 8:00 AM and 5:00 PM. We do not publish fixed rate cards because every home is quoted to fit.',
      },
    ],
  },
  fate: {
    titleLead: 'House Cleaning in Fate, TX',
    h1Place: 'Fate, TX',
    description:
      'Residential house cleaning in Fate, TX for Woodcreek, Williamsburg, and Avondale homes. Construction dust, hard water, and recurring visits. Quote.',
    faqs: [
      {
        q: 'Why does dust build up so fast inside Fate homes near new subdivisions?',
        a: 'Ongoing lot grading around Woodcreek, Williamsburg, and Monterra sends fine soil and construction grit through garage entries and window tracks. We dust top down from ceiling fans and blinds to baseboards every visit.',
      },
      {
        q: 'Do you clean 3,500 to 4,000 sq ft contemporary ranch homes in Fate?',
        a: 'Yes. Hannah leads our 4-person crew so larger single-story and two-story Fate floor plans are finished thoroughly in a single scheduled visit.',
      },
      {
        q: 'When should a newer Fate home book a deep clean instead of standard cleaning?',
        a: 'Once a home hits the 3-to-5-year mark, hard-water scale on glass showers, cabinet grime, and slab-shift dust along baseboards usually need a deep clean first, followed by recurring standard visits.',
      },
      {
        q: 'Are supplies included for Fate house cleaning appointments?',
        a: 'Yes. Our crew brings its own residential supplies matched to quartz, granite, tile, and hardwood floors. Call (972) 435-9262 or book online for a free quote.',
      },
    ],
  },
  rowlett: {
    titleLead: 'House Cleaning in Rowlett, TX',
    h1Place: 'Rowlett, TX',
    description:
      'Residential house cleaning in Rowlett, TX near Lake Ray Hubbard, Waterview, and Dalrock. Recurring, deep, and move-out visits. Request a free quote.',
    faqs: [
      {
        q: 'Do you clean both older Dalrock homes and newer Waterview builds in Rowlett?',
        a: 'Yes. We adjust products for older tile, wood trim, and fixtures on settled 1980s and 1990s streets as well as modern stone and glass finishes in Waterview and Waters Edge.',
      },
      {
        q: 'How do you handle pollen and tree sap near the Lake Ray Hubbard trails?',
        a: 'Pecan, cedar elm, and hackberry trees drop seasonal pollen and sticky sap tracked in from patios. We wipe reachable interior sills, clean back-door tile, and vacuum entry rugs thoroughly.',
      },
      {
        q: 'Can I book recurring biweekly house cleaning in Rowlett?',
        a: 'Yes. Weekly, biweekly, and monthly standard visits keep kitchens, bathrooms, and floors ahead of lake humidity and hard-water mineral spotting.',
      },
      {
        q: 'Do you offer move-out cleaning for Rowlett rentals and home sales?',
        a: 'Yes. Our move-in and move-out service cleans inside cabinets, appliances, baths, baseboards, and floors once furniture is cleared. Request a free quote online.',
      },
    ],
  },
  'royse-city': {
    titleLead: 'House Cleaning in Royse City, TX',
    h1Place: 'Royse City, TX',
    description:
      'Residential house cleaning in Royse City, TX for Creekshaw, Heritage Ranch, and downtown homes. Recurring, deep, and move-out visits. Free quote.',
    faqs: [
      {
        q: 'How do you clean baseboard gaps caused by clay soil shifting in Royse City?',
        a: 'Blackland Prairie clay expands after spring rain and shrinks in August, pulling baseboards slightly from the floor. We use a crevice tool and damp cloth along those edges instead of a quick vacuum pass.',
      },
      {
        q: 'Do you serve new subdivisions like Creekshaw and Heritage Ranch?',
        a: 'Yes. We clean both established homes near downtown Royse City and newer builds in Creekshaw, Magnolia Estates, and Heritage Ranch.',
      },
      {
        q: 'Can I schedule a post-construction or move-in clean in Royse City?',
        a: 'Yes. We clear drywall dust from vents, shelves, and trim and descale new plumbing fixtures before you unpack.',
      },
      {
        q: 'What are your hours for Royse City house cleaning?',
        a: 'We operate daily from 8:00 AM to 5:00 PM for residential cleaning only. Call (972) 435-9262 or use /book-now for a free quote.',
      },
    ],
  },
  'mclendon-chisholm': {
    titleLead: 'House Cleaning in McLendon-Chisholm, TX',
    h1Place: 'McLendon-Chisholm, TX',
    description:
      'House cleaning in McLendon-Chisholm, TX for Sonoma Verde, Kingsbridge, and acreage custom homes. Recurring, deep, and move-out visits. Free quote.',
    faqs: [
      {
        q: 'Do you clean custom acreage homes in Sonoma Verde, Kingsbridge, and MiraVista Estates?',
        a: 'Yes. Many McLendon-Chisholm homes sit on 1 to 5+ acres with large kitchens, multiple baths, and wide-open living areas. We quote each visit to match your exact floor plan.',
      },
      {
        q: 'How do you keep construction dust down when nearby acreage lots are being built?',
        a: 'We dust high to low across ceiling fans, return vents, blinds, and sliding-door tracks on every visit so fine grading dust does not resettle on counters and floors.',
      },
      {
        q: 'Does your crew bring supplies safe for natural stone and hardwood floors?',
        a: 'Yes. We carry separate residential products for granite, quartz, tile, stained concrete, and hardwood.',
      },
      {
        q: 'How do I book a deep clean or recurring service in McLendon-Chisholm?',
        a: 'Share your home details at /book-now or call (972) 435-9262 between 8:00 AM and 5:00 PM daily for a free custom quote.',
      },
    ],
  },
  wylie: {
    titleLead: 'House Cleaning in Wylie, TX',
    h1Place: 'Wylie, TX',
    description:
      'Residential house cleaning in Wylie, TX for Woodbridge, Inspiration, and Kreymer East homes between Lake Lavon and Lake Ray Hubbard. Request a quote.',
    faqs: [
      {
        q: 'How do you handle hard-water buildup in 2000s-era Wylie bathrooms?',
        a: 'Homes built in the 2000s across Woodbridge and Kreymer East often have years of mineral film on shower glass and faucets. We descale fixtures and scrub grout lines rather than wiping over scale.',
      },
      {
        q: 'Why do return vents and ceiling fans collect so much dust in Wylie summers?',
        a: 'With August highs around 95 degrees and air conditioning running nonstop between Lake Lavon and Lake Ray Hubbard, vents and fan blades pull humid dust fast. We wipe them during every visit.',
      },
      {
        q: 'Do you offer pre-listing cleaning before listing photos in Wylie?',
        a: 'Yes. Our pre-listing visit details kitchens, descaled bathrooms, baseboards, and floors so rooms photograph cleanly for buyers.',
      },
      {
        q: 'Can I set up weekly or biweekly cleaning in Inspiration or Braddock Place?',
        a: 'Yes. We offer weekly, biweekly, monthly, and one-time residential visits across Wylie. Request a free quote online or call (972) 435-9262.',
      },
    ],
  },
  'chandlers-landing': {
    titleLead: 'House Cleaning in Chandlers Landing, TX',
    h1Place: 'Chandlers Landing, TX',
    description:
      'House cleaning in Chandlers Landing, Rockwall, TX for lakeside custom homes and Marina Village condos. Gate-coordinated recurring and deep cleans.',
    faqs: [
      {
        q: 'How does Ivy Cleans coordinate with the Chandlers Landing guard gate?',
        a: 'We send our crew names and arrival window ahead of time so gatehouse check-in is quick and predictable on every visit.',
      },
      {
        q: 'Do you clean both Marina Village condos and custom lakefront homes?',
        a: 'Yes. We clean condos, townhomes, and custom houses across Chandlers Landing #7, #19, and Marina Village, adapting our checklist to each unique floor plan.',
      },
      {
        q: 'Do you handle Airbnb and short-term rental turnovers in Chandlers Landing?',
        a: 'Yes. Our Airbnb turnover service descales shower glass, checks caulk lines for lake humidity mildew, and resets kitchens and floors between guests.',
      },
      {
        q: 'How do I request a quote for my Chandlers Landing home?',
        a: 'Submit your details at /book-now or call (972) 435-9262 daily from 8:00 AM to 5:00 PM for a free residential estimate.',
      },
    ],
  },
  'the-shores': {
    titleLead: 'House Cleaning in The Shores, TX',
    h1Place: 'The Shores, TX',
    description:
      'Residential house cleaning in The Shores, Rockwall, TX near Shores Country Club and Hillside. Recurring, deep, and move-out visits. Request a quote.',
    faqs: [
      {
        q: 'Do you clean both 1980s brick ranches and 2000s two-story homes in The Shores?',
        a: 'Yes. The Shores was built in phases from 1979 to 2006, and we match our products to older tile, wood trim, and fixtures as well as newer stone and glass.',
      },
      {
        q: 'How do you handle grass clippings and sprinkler spots near Shores Country Club fairways?',
        a: 'Fairway homes track clippings onto back-door tile and collect hard-water overspray on lower patio glass. We vacuum and damp-mop entries and wipe reachable interior patio doors and sills.',
      },
      {
        q: 'What is the best first visit for a long-established home in Hillside or The Shores?',
        a: 'Start with a deep cleaning to remove decades of hard-water mineral scale, grout film, and baseboard dust, then switch to biweekly or monthly standard visits.',
      },
      {
        q: 'Are quotes free for homes in The Shores?',
        a: 'Yes. Every quote is free and tailored to your home. Request one at /book-now or call (972) 435-9262 daily 8:00 AM to 5:00 PM.',
      },
    ],
  },
}

export function rockwallAreaSeo(slug: string): RockwallAreaSeo | undefined {
  return ROCKWALL_AREA_SEO[slug]
}
