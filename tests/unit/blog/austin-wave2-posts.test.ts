import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getCity } from '@/server/content/store'
import { cleanArticleHtml, plainText } from '@/server/blog/html'

const DIR = join(process.cwd(), 'content/blog/austin')

type SeedPost = {
  cityKey: string
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  html: string
}

const REQUIRED: Record<string, string[]> = {
  'austin-move-out-cleaning-checklist': [
    '/services/move-in-move-out-cleaning',
    '/services/apartment-cleaning',
    '/cleaning-services',
    '/book-now',
  ],
  'austin-standard-vs-deep-vs-move-out': [
    '/cleaning-services',
    '/services/standard-cleaning',
    '/services/deep-cleaning',
    '/services/move-in-move-out-cleaning',
    '/book-now',
  ],
  'austin-airbnb-turnover-cleaning': [
    '/services/airbnb-cleaning',
    '/travis-heights',
    '/south-congress-soco',
    '/book-now',
  ],
  'austin-post-construction-dust': [
    '/services/post-construction-cleaning',
    '/leander',
    '/cedar-park',
    '/pflugerville',
    '/georgetown',
    '/book-now',
  ],
}

function loadPosts(): SeedPost[] {
  return readdirSync(DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(join(DIR, name), 'utf8')) as SeedPost)
}

function firstParagraph(html: string): string {
  const match = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(html)
  return match ? plainText(match[1]) : ''
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

function h2s(html: string): string[] {
  return [...html.matchAll(/<h2>([\s\S]*?)<\/h2>/gi)].map((m) => plainText(m[1]))
}

function hrefs(html: string): string[] {
  return [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
}

const austin = await getCity('austin')
const posts = loadPosts()

describe('Austin Wave 2 blog posts', () => {
  it('ships the four buyer-intent slugs', () => {
    expect(posts.map((p) => p.slug).sort()).toEqual(Object.keys(REQUIRED).sort())
  })

  it.each(posts)('$slug meets title, intro, heading, and link rules', (post) => {
    expect(post.cityKey).toBe('austin')
    expect(post.title.length).toBeGreaterThanOrEqual(40)
    expect(post.title.length).toBeLessThanOrEqual(55)
    expect(post.metaTitle).toBe(post.title)
    expect(post.metaDescription.length).toBeGreaterThan(70)

    const intro = firstParagraph(post.html)
    const introWords = wordCount(intro)
    expect(introWords).toBeGreaterThanOrEqual(80)
    expect(introWords).toBeLessThanOrEqual(120)
    expect(wordCount(intro.split(/\s+/).slice(0, 40).join(' '))).toBeGreaterThan(20)
    expect((post.html.match(/<strong>/g) ?? []).length).toBeGreaterThanOrEqual(2)

    const headings = h2s(post.html)
    expect(headings.length).toBeGreaterThanOrEqual(5)
    expect(headings.some((h) => h.endsWith('?'))).toBe(true)
    for (const heading of headings) {
      expect(heading[0]).toBe(heading[0]?.toUpperCase())
      expect(heading.slice(1)).not.toMatch(/\b[A-Z][a-z]+ [A-Z]/)
    }

    const links = hrefs(post.html)
    for (const href of REQUIRED[post.slug] ?? []) expect(links).toContain(href)
    expect(links.some((href) => href.startsWith('/services/') || href === '/cleaning-services' || href === '/book-now')).toBe(
      true,
    )
    const firstChunk = post.html.slice(0, Math.ceil(post.html.length * 0.4))
    expect(firstChunk).toMatch(/href="\/(services\/|cleaning-services|book-now)/)

    const cleaned = cleanArticleHtml(post.html, post.title, austin)
    for (const href of REQUIRED[post.slug] ?? []) expect(cleaned).toContain(`href="${href}"`)
    expect(cleaned).not.toContain('<span>')

    const text = plainText(post.html).toLowerCase()
    expect(text).not.toMatch(/\$\d/)
    expect(text).not.toMatch(/\b\d+\s*stars?\b/)
    expect(text).not.toMatch(/deposit[- ]back guarantee/)
    expect(text).not.toMatch(/we guarantee/)
    expect(post.html).not.toMatch(/click here|learn more/i)
  })
})
