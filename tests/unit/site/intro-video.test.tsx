import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Intro from '@/site/components/Intro'
import IntroVideo from '@/site/components/IntroVideo'
import { cityBits, getCity } from '@/server/content/store'
import { introVideoJsonLd } from '@/site/data/structured-data'
import {
  INTRO_VIDEO_THUMBNAIL,
  INTRO_VIDEO_TITLE,
  INTRO_VIDEO_UPLOAD_DATE,
} from '@/site/data/intro-video'
import { servicesData } from '@/site/data/services'

const minneapolis = await getCity('minneapolis')
const orlando = await getCity('orlando')

describe('homepage intro video', () => {
  it('keeps the Minneapolis eager iframe and clone title', () => {
    const html = renderToStaticMarkup(<IntroVideo bits={cityBits(minneapolis)} />)
    expect(html).toContain('<iframe')
    expect(html).toContain('https://www.youtube.com/embed/OBgUjubbP88?start=1')
    expect(html).toContain('Book Your House Cleaning with Ivy Cleans | Minneapolis’s Top Cleaning Service')
    expect(html).not.toContain('Play video:')
  })

  it('renders a click-to-play preview for a non-Minneapolis city', () => {
    const html = renderToStaticMarkup(
      <IntroVideo bits={cityBits(orlando)} clickToPlay label="How Ivy Cleans works in Orlando" />,
    )
    expect(html).not.toContain('<iframe')
    expect(html).toContain(INTRO_VIDEO_THUMBNAIL)
    expect(html).toContain('Play video: How Ivy Cleans works in Orlando')
    expect(html).toContain('<button')
  })

  it('uses the city heading on the non-Minneapolis homepage intro', () => {
    const { serviceIntro, serviceIntroLinks } = servicesData(orlando)
    const html = renderToStaticMarkup(
      <Intro
        serviceIntro={serviceIntro}
        serviceIntroLinks={serviceIntroLinks}
        bits={cityBits(orlando)}
        heading={`What house cleaning in ${orlando.city} covers`}
        priorityHeading={`How Ivy Cleans works in ${orlando.city}`}
      />,
    )
    expect(html).toContain('How Ivy Cleans works in Orlando')
    expect(html).toContain('Play video: How Ivy Cleans works in Orlando')
    expect(html).not.toContain('youtube.com/embed')
  })
})

describe('introVideoJsonLd', () => {
  it('emits VideoObject for Orlando from the verified YouTube fields', () => {
    const node = introVideoJsonLd(orlando)
    expect(node).toMatchObject({
      '@type': 'VideoObject',
      name: INTRO_VIDEO_TITLE,
      thumbnailUrl: INTRO_VIDEO_THUMBNAIL,
      uploadDate: INTRO_VIDEO_UPLOAD_DATE,
      embedUrl: 'https://www.youtube-nocookie.com/embed/OBgUjubbP88',
      contentUrl: 'https://www.youtube.com/watch?v=OBgUjubbP88',
    })
  })

  it('emits nothing for Minneapolis', () => {
    expect(introVideoJsonLd(minneapolis)).toBeNull()
  })
})
