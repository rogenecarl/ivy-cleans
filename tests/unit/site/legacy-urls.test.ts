import { describe, expect, it } from 'vitest'
import {
  isLegacyPostSlug,
  isRetiredLegacyPost,
  legacyTarget,
  LEGACY_POST_SLUGS,
} from '@/site/data/legacy-urls'

describe('legacyTarget', () => {
  it('leaves a retired post with no closer page unmapped, so it can 410', () => {
    expect(legacyTarget('how-to-clean-a-microwave')).toBeNull()
    expect(isRetiredLegacyPost('how-to-clean-a-microwave')).toBe(true)
    expect(isLegacyPostSlug('how-to-clean-a-microwave')).toBe(true)
  })

  it('sends a topic post to the service that answers it', () => {
    expect(legacyTarget('house-cleaning-rates-in-minneapolis')).toBe('/cleaning-services')
    expect(legacyTarget('how-do-i-prepare-my-house-for-deep-cleaning')).toBe('/services/deep-cleaning')
    expect(legacyTarget('move-in-out-cleaning-checklist')).toBe('/services/move-in-move-out-cleaning')
    expect(isRetiredLegacyPost('house-cleaning-rates-in-minneapolis')).toBe(false)
    expect(isRetiredLegacyPost('same-day-house-cleaning-in-minnesota')).toBe(false)
  })

  it('sends the old pages to their replacements', () => {
    expect(legacyTarget('book')).toBe('/book-now')
    expect(legacyTarget('contact-us')).toBe('/contact')
    expect(legacyTarget('move-in-move-out-cleaning-st-paul-mn')).toBe('/services/move-in-move-out-cleaning')
    expect(isRetiredLegacyPost('book')).toBe(false)
  })

  it('lets the injected spam page and unknown slugs 404', () => {
    expect(legacyTarget('vavada-casino')).toBeNull()
    expect(legacyTarget('cleaning-services-edina')).toBeNull()
    expect(isRetiredLegacyPost('vavada-casino')).toBe(false)
    expect(LEGACY_POST_SLUGS).not.toContain('vavada-casino')
  })

  it('covers every old post', () => {
    expect(LEGACY_POST_SLUGS).toHaveLength(93)
    const retired = LEGACY_POST_SLUGS.filter((slug) => isRetiredLegacyPost(slug))
    expect(retired).toHaveLength(79)
    for (const slug of LEGACY_POST_SLUGS) {
      expect(isLegacyPostSlug(slug), slug).toBe(true)
      if (legacyTarget(slug) === null) expect(isRetiredLegacyPost(slug), slug).toBe(true)
      else expect(isRetiredLegacyPost(slug), slug).toBe(false)
    }
  })
})
