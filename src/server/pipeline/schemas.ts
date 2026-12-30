// zod v4 structured-output schemas, .strict() everywhere. NO min/max/length: the API rejects them; put counts in the prompt.

import { z } from 'zod'
import { RecruitingOpsSchema } from '@/server/recruiting/config'
import { SERVICE_SLUGS } from '@/site/data/services/registry'

// A local fact and what it means for cleaning. copySafe false = operator judgement only, never printed.
// Per-market operations facts, entered by a human. Optional means 'may be absent', never 'may be ignored'.
// Exempt from the no-min/max rule: never sent as an output format.
export const MarketOpsSchema = z
  .object({
    /** ZIP codes this branch actually serves. Operator-entered, never modelled. */
    zips: z.array(z.string()).optional(),
    /** "2024-03" — the month you started serving this market. */
    servingSince: z.string().optional(),
    /** First name only. "Maria". Never a surname. */
    crewLead: z.string().optional(),
    crewSize: z.number().int().positive().optional(),
    /** Rounded DOWN to a number you can defend if asked. */
    homesCleaned: z.number().int().nonnegative().optional(),
    /** Real reviews from customers IN this market. */
    reviews: z
      .array(
        z
          .object({
            quote: z.string(),
            firstName: z.string(),
            /** The area they live in, e.g. "Cinco Ranch". */
            area: z.string(),
            date: z.string().optional(),
          })
          .strict()
      )
      .optional(),
    // photos of this crew or market; alt written by the operator. Absent = no gallery.
    photos: z
      .array(z.object({ path: z.string(), alt: z.string() }).strict())
      .optional(),
    /** The owner's own line on insurance and bonding, rendered verbatim on the About page. */
    insurance: z.string().optional(),
    /** Public profiles for THIS branch (Google Business Profile, Yelp, Facebook page). */
    profiles: z.array(z.object({ label: z.string(), url: z.string() }).strict()).optional(),
    /** Recruiting pages settings (operator input, never model output). */
    recruiting: RecruitingOpsSchema.optional(),
    /** True when this branch has no street address and serves a radius instead. */
    serviceAreaBusiness: z.boolean().optional(),
    /** True to show a city-level map (city + state, no street pin). Opt-in. */
    cityMap: z.boolean().optional(),
  })
  .strict()
export type MarketOps = z.infer<typeof MarketOpsSchema>

export const ConditionSchema = z
  .object({
    condition: z.string(),
    implication: z.string(),
    copySafe: z.boolean(),
  })
  .strict()
export type Condition = z.infer<typeof ConditionSchema>

// One area's researched fact. `subdivisions` is the highest-value field: checkable, so never invented — empty is correct.
// A subdivision is not a suburb (Cinco Ranch sits inside Katy).
export const SuburbSchema = z
  .object({
    name: z.string(),
    slug: z.string(),
    subdivisions: z.array(z.string()),
    housingCharacter: z.string(),
    /** Other areas from the same list that border this one, by name. Code turns them into slugs and makes them symmetric. */
    neighbors: z.array(z.string()),
    conditions: z.array(ConditionSchema),
  })
  .strict()
export type Suburb = z.infer<typeof SuburbSchema>

// Research output. `conditions` and the per-suburb fields replaced `landmarks`, which fed one identical sentence per site.
export const ResearchSchema = z
  .object({
    suburbs: z.array(SuburbSchema),
    conditions: z.array(ConditionSchema),
    zips: z.array(z.string()),
    keywords: z.array(z.string()),
  })
  .strict()
export type ResearchOutput = z.infer<typeof ResearchSchema>

// The structuring call's output: the research above, with every item tagged by the source ids (S1…) that state it.
// Code turns it into ResearchOutput plus a claim list; an item no source states never gets that far.
const Sourced = { sources: z.array(z.string()) }
const SourcedConditionSchema = z.object({ ...ConditionSchema.shape, ...Sourced }).strict()

export const ResearchStructuredSchema = z
  .object({
    suburbs: z.array(
      z
        .object({
          name: z.string(),
          slug: z.string(),
          ...Sourced,
          subdivisions: z.array(z.object({ name: z.string(), ...Sourced }).strict()),
          housing: z.object({ text: z.string(), ...Sourced }).strict(),
          neighbors: z.array(z.string()),
          conditions: z.array(SourcedConditionSchema),
        })
        .strict(),
    ),
    conditions: z.array(SourcedConditionSchema),
    zips: z.array(z.object({ zip: z.string(), ...Sourced }).strict()),
    keywords: z.array(z.string()),
  })
  .strict()
export type ResearchStructured = z.infer<typeof ResearchStructuredSchema>

// One area's slice of the structuring pass. Same suburb object as ResearchStructured, so a merge is a list of these.
export const AreaStructureSchema = ResearchStructuredSchema.shape.suburbs.element
export type AreaStructure = z.infer<typeof AreaStructureSchema>

// City-wide slice: metro conditions, ZIPs, keywords. Per-area housing stays on AreaStructureSchema.
export const CityStructureSchema = z
  .object({
    conditions: ResearchStructuredSchema.shape.conditions,
    zips: ResearchStructuredSchema.shape.zips,
    keywords: ResearchStructuredSchema.shape.keywords,
  })
  .strict()
export type CityStructure = z.infer<typeof CityStructureSchema>

// The fact check's answer: one verdict per claim id it was given.
export const FactCheckSchema = z
  .object({
    verdicts: z.array(
      z
        .object({ id: z.string(), verdict: z.enum(['supported', 'unclear', 'contradicted']), reason: z.string() })
        .strict(),
    ),
  })
  .strict()

export const FrontSectionsSchema = z
  .object({
    heroParagraphs: z.array(z.string()),
    serviceIntro: z.array(z.string()),
    cards: z
      .object({
        dusting: z.string(),
        vacuuming: z.string(),
        bathroom: z.string(),
        window: z.string(),
        upholstery: z.string(),
      })
      .strict(),
  })
  .strict()
export type FrontSectionsOutput = z.infer<typeof FrontSectionsSchema>

// DeepSchema removed: the 'what is deep cleaning' text is canonical and static (src/site/data/deep-cleaning.ts)

// one area page's copy, three blocks so the similarity checker compares like with like
export const SuburbCopySchema = z
  .object({
    /** Hero: that we work here, plus one concrete local fact. 60–90 words. */
    intro: z.string(),
    /** What the homes here are actually like. Names subdivisions. 90–130 words. */
    homes: z.string(),
    /** Local conditions and what we do about them. 90–130 words. */
    local: z.string(),
    /** Up to three phrases already in the copy above, each pointing at a service. Checked in code; bad ones dropped. */
    links: z.array(
      z
        .object({
          slot: z.enum(['intro', 'homes', 'local']),
          anchor: z.string(),
          service: z.enum(SERVICE_SLUGS),
        })
        .strict(),
    ),
    /** Page title lead, including the city name. The brand suffix is added in code. */
    title: z.string(),
    /** H1 place line, including the city name, e.g. "Old Town Alexandria". */
    h1: z.string(),
    /** Unique meta description. The prompt asks for 135 to 155 characters. */
    description: z.string(),
    /** Labels for researched neighbour areas. Code drops unknown slugs. */
    neighborLinks: z.array(z.object({ slug: z.string(), label: z.string() }).strict()),
    /** Local FAQs. The prompt asks for four. */
    faqs: z.array(z.object({ q: z.string(), a: z.string() }).strict()),
  })
  .strict()
export type SuburbCopyOutput = z.infer<typeof SuburbCopySchema>

export const GuideCopySchema = z
  .object({
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    intro: z.string(),
    hubLead: z.string(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() }).strict()),
    links: z.array(
      z
        .object({
          label: z.string(),
          target: z.enum(['standard-cleaning', 'deep-cleaning', 'cleaning-services', 'book-now']),
        })
        .strict(),
    ),
  })
  .strict()
export type GuideCopyOutput = z.infer<typeof GuideCopySchema>

// one service page's local section; the word range lives in the prompt
export const ServiceCopySchema = z
  .object({
    /** 90-130 words. What this city's homes, climate or habits change. */
    local: z.string(),
    /** Up to two phrases already in the copy that name an area, each with that area's name. Checked in code. */
    links: z.array(z.object({ anchor: z.string(), area: z.string() }).strict()),
  })
  .strict()
export type ServiceCopyOutput = z.infer<typeof ServiceCopySchema>

// HomeProseSchema removed: the ZIP/landmark sentences were identical across sites; ZIPs render as a list
