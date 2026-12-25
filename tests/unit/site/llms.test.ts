import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { llmsTxt, LLMS_POST_LIMIT } from '@/site/data/llms'
import { SERVICE_SLUGS } from '@/site/data/services/registry'
import type { CityContent } from '@/server/content/types'

const orlandoFile = await getCity('orlando')
const minneapolis = await getCity('minneapolis')
const austin = await getCity('austin')

/** Local orlando.json is a stale draft; production reads the live Neon row. Overlay the live facts the brief must print. */
const orlando: CityContent = {
  ...orlandoFile,
  status: 'live',
  domain: 'www.ivycleansorlando.com',
  phone: '786-460-0225',
  phoneDisplay: '(786) 460-0225',
  phoneHref: 'tel:7864600225',
  address: '120 W Robinson St, Orlando, FL 32801',
  contactAddress: '120 W Robinson St, Orlando, FL 32801',
  ops: { ...orlandoFile.ops, servingSince: '2023' },
}

describe('llmsTxt', () => {
  it('writes an Orlando brief with canonical URLs, residential scope, and every live suburb', () => {
    const text = llmsTxt(orlando, [
      { slug: 'humidity-mildew', title: 'How to Remove Mildew From Shower Grout in Florida' },
    ])
    expect(text.startsWith('# Ivy Cleans Orlando\n')).toBe(true)
    expect(text).toContain('> Residential house cleaning in Orlando and surrounding Central Florida suburbs.')
    expect(text).toContain('- Website: https://www.ivycleansorlando.com')
    expect(text).toContain('- Book a free quote: https://www.ivycleansorlando.com/book-now')
    expect(text).toContain('- Phone: (786) 460-0225')
    expect(text).toContain('- Address: 120 W Robinson St, Orlando, FL 32801')
    expect(text).toContain('Winter Garden')
    expect(text).toContain('Oviedo')
    expect(text).toContain('[Winter Garden](https://www.ivycleansorlando.com/winter-garden)')
    expect(text).toContain('[Oviedo](https://www.ivycleansorlando.com/oviedo)')
    expect(text).toContain('https://www.ivycleansorlando.com/cleaning-tips')
    expect(text).toContain('https://www.ivycleansorlando.com/areas-we-serve')
    expect(text).toContain('https://www.ivycleansorlando.com/about')
    expect(text).toContain('https://www.ivycleansorlando.com/sitemap.xml')
    expect(text).toContain('[How to Remove Mildew From Shower Grout in Florida](https://www.ivycleansorlando.com/blog/humidity-mildew)')
    for (const slug of SERVICE_SLUGS) {
      expect(text).toContain(`https://www.ivycleansorlando.com/services/${slug}`)
    }
    expect(text.toLowerCase()).not.toMatch(/commercial|janitorial|office cleaning|offices/)
    expect(text).not.toMatch(/\$\d/)
  })

  it('lists Minneapolis and Austin on their own domains without leaking another city', () => {
    const mn = llmsTxt(minneapolis)
    const tx = llmsTxt(austin)
    expect(mn).toContain('# Ivy Cleans Minneapolis')
    expect(mn).toContain('https://www.ivycleans.com/book-now')
    expect(mn).toContain('5821 Cedar Lake Road')
    expect(tx).toContain('# Ivy Cleans Austin')
    expect(tx).toContain('https://www.ivycleansaustin.com/')
    expect(mn).not.toContain('ivycleansorlando.com')
    expect(tx).not.toContain('ivycleansorlando.com')
    expect(mn).not.toContain('ivycleansaustin.com')
  })

  it('omits the posts section when the blog store is empty or unavailable', () => {
    expect(llmsTxt(austin)).not.toContain('## Recent posts')
    expect(llmsTxt(austin, [])).not.toContain('## Recent posts')
  })

  it('caps recent posts and keeps suburb links off when the city has no area pages', () => {
    const posts = Array.from({ length: LLMS_POST_LIMIT + 3 }, (_, i) => ({
      slug: `post-${i}`,
      title: `Post ${i}`,
    }))
    const text = llmsTxt(austin, posts)
    expect(text).toContain('## Recent posts')
    expect(text).toContain('/blog/post-0')
    expect(text).toContain(`/blog/post-${LLMS_POST_LIMIT - 1}`)
    expect(text).not.toContain(`/blog/post-${LLMS_POST_LIMIT}`)

    const unlinked = { ...austin, hasSuburbPages: false }
    const bare = llmsTxt(unlinked)
    expect(bare).not.toContain('## Service areas')
    expect(bare).not.toContain('/round-rock')
    expect(bare).not.toContain('/areas-we-serve')
  })
})
