import { describe, expect, it } from 'vitest'
import { isRetiredLegacyPath } from '@/server/content/legacy-gone'
import { resolveRewrite, type DomainsIndex } from '@/server/content/resolve-rewrite'

const cities = ['minneapolis', 'houston', 'orlando']
const domains: DomainsIndex = {
  default: 'minneapolis',
  hosts: {
    'ivycleans.com': 'minneapolis',
    'www.ivycleans.com': 'minneapolis',
    'ivycleansorlando.com': 'orlando',
  },
}

function goneOn(host: string, pathname: string, previewAllowed = false): boolean {
  const rewritten = resolveRewrite(host, pathname, domains, cities, previewAllowed)
  return isRetiredLegacyPath(rewritten ?? pathname, cities)
}

describe('isRetiredLegacyPath', () => {
  it('marks a retired Minneapolis post gone, with or without a trailing slash', () => {
    expect(goneOn('ivycleans.com', '/how-to-clean-a-microwave')).toBe(true)
    expect(goneOn('ivycleans.com', '/how-to-clean-a-microwave/')).toBe(true)
    expect(goneOn('www.ivycleans.com', '/how-to-clean-bathroom-walls/')).toBe(true)
    expect(goneOn('localhost:3000', '/how-to-clean-a-microwave')).toBe(true)
  })

  it('marks the same retired slug gone on a draft preview path', () => {
    expect(goneOn('localhost:3000', '/minneapolis/how-to-clean-a-microwave')).toBe(true)
    expect(goneOn('localhost:3000', '/houston/how-to-clean-a-microwave/')).toBe(true)
    expect(goneOn('localhost:3000', '/orlando/how-to-clean-a-microwave')).toBe(true)
  })

  it('leaves 1-to-1 TARGETS replacements for the slug page to 308', () => {
    for (const path of [
      '/book',
      '/book/',
      '/house-cleaning-rates-in-minneapolis',
      '/same-day-house-cleaning-in-minnesota/',
      '/how-do-i-prepare-my-house-for-deep-cleaning',
      '/move-in-out-cleaning-checklist/',
      '/move-in-move-out-cleaning-st-paul-mn',
    ]) {
      expect(goneOn('ivycleans.com', path), path).toBe(false)
    }
  })

  it('leaves live pages, the blog listing, suburb slugs, and unknown URLs alone', () => {
    for (const path of [
      '/',
      '/blog',
      '/blog/',
      '/blog/how-to-clean-a-microwave',
      '/contact',
      '/cleaning-services',
      '/cleaning-services-edina',
      '/vavada-casino',
      '/no-such-page',
    ]) {
      expect(goneOn('ivycleans.com', path), path).toBe(false)
    }
  })

  it('does not treat a mapped-host /minneapolis/<slug> as a public retired post', () => {
    // Anonymous visitors on the brand domain get that path rewritten into the city tree and 404.
    expect(goneOn('ivycleans.com', '/minneapolis/how-to-clean-a-microwave')).toBe(false)
  })

  it('marks a signed-in operator preview of a retired post gone', () => {
    expect(goneOn('ivycleans.com', '/minneapolis/how-to-clean-a-microwave', true)).toBe(true)
  })
})
