import type { CityContent, MarketPhoto, MarketReview } from '@/server/content/types'
import { cityHref, realAddress } from '@/server/content/interpolate'
import { ABOUT_STORY_SLOT, aboutReady, sinceLabel } from '@/server/pipeline/about'
import { metaDescription } from './meta'
import { isMinneapolis } from './clone-city'

export { aboutReady }

export type AboutData = {
  meta: { title: string; description: string }
  h1: string
  facts: { label: string; value: string }[]
  story: string[] | undefined
  // a caption containing "crew" marks the crew photo; without one the crew block is text only
  crew: { lead: string | undefined; photo: MarketPhoto | undefined }
  reviews: MarketReview[]
  photos: MarketPhoto[]
  contact: { phone: string; phoneHref: string; address: string | undefined; contactHref: string; bookHref: string }
}

/** Everything the About page prints, all of it from the operator's own facts; the story is the one model-written passage. */
export function aboutData(c: CityContent): AboutData {
  const ops = c.ops ?? {}
  const facts: AboutData['facts'] = []
  if (ops.servingSince) facts.push({ label: `Serving ${c.city} since`, value: sinceLabel(ops.servingSince) })
  if (ops.crewSize !== undefined) facts.push({ label: 'Crew', value: `${ops.crewSize} people` })
  if (ops.homesCleaned !== undefined) facts.push({ label: 'Homes cleaned here', value: ops.homesCleaned.toLocaleString('en-US') })

  const storyRaw = c.sections[ABOUT_STORY_SLOT]
  const story = Array.isArray(storyRaw) && storyRaw.length ? storyRaw : undefined
  const photos = ops.photos ?? []
  const crewPhoto = photos.find((p) => /\bcrew\b/i.test(p.alt))

  return {
    meta: {
      title: isMinneapolis(c)
        ? `About Ivy Cleans | House Cleaning in ${c.city}, ${c.state}`
        : `About ${c.city} House Cleaning | Ivy Cleans`,
      description: metaDescription(
        [
          `Ivy Cleans in ${c.city}`,
          ops.servingSince ? `serving since ${sinceLabel(ops.servingSince)}` : '',
          ops.crewLead ? `led by ${ops.crewLead}` : '',
        ]
          .filter(Boolean)
          .join(', ')
          .concat(
            (ops.reviews?.length ?? 0) > 0
              ? '. Who we are, how the crew works, and what local house cleaning customers say.'
              : '. Who we are, how the crew works, and how to request a house cleaning quote.',
          ),
      ),
    },
    h1: isMinneapolis(c) ? `About Ivy Cleans in ${c.city}, ${c.state}` : `About ${c.city} House Cleaning`,
    facts,
    story,
    crew: { lead: ops.crewLead, photo: crewPhoto },
    reviews: ops.reviews ?? [],
    photos: photos.filter((p) => p !== crewPhoto),
    contact: {
      phone: c.phone,
      phoneHref: c.phoneHref,
      address: realAddress(c.address),
      contactHref: cityHref(c, '/contact'),
      bookHref: cityHref(c, '/book-now'),
    },
  }
}
