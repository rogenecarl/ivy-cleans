// tests/unit/content/quality.test.ts
/*
 * The quality validators — content-strategy item D.
 *
 * similarity.ts asks "is this copy the same as some other city's". These ask
 * the different question: "did the copy do the job the prompt gave it".
 * Every check is mechanical and reads only the finished document, so it runs
 * at publish, where the draft sidecar is already gone.
 */
import { describe, expect, it } from 'vitest'
import { BANNED_PHRASES, checkQuality } from '@/server/content/quality'
import type { CityContent, MarketOps, Suburb } from '@/server/content/types'

function suburb(over: Partial<Suburb> = {}): Suburb {
  return {
    name: 'Katy',
    slug: 'katy',
    subdivisions: ['Cinco Ranch', 'Firethorne', 'Seven Meadows', 'Kelliwood'],
    housingCharacter: 'Master-planned, built 2000 onward.',
    neighbors: [],
    conditions: [],
    ...over,
  }
}

function doc(over: {
  suburbs?: Suburb[]
  sections?: Record<string, string | string[]>
  ops?: MarketOps
}): CityContent {
  return {
    city: 'Houston',
    state: 'TX',
    stateName: 'Texas',
    phone: '713-555-0142',
    phoneDisplay: '(713) 555-0142',
    phoneHref: 'tel:7135550142',
    address: '1 Test St',
    status: 'draft',
    hasSuburbPages: true,
    maps: { front: null, home: null, contact: null },
    research: {
      suburbs: over.suburbs ?? [],
      zips: [],
      conditions: [],
      mapEmbedUrl: null,
    },
    sections: over.sections ?? {},
    ...(over.ops ? { ops: over.ops } : {}),
  }
}

/** The three slots one area page is assembled from. */
function areaCopy(slug: string, text: string): Record<string, string> {
  return {
    [`suburb.${slug}.intro`]: text,
    [`suburb.${slug}.homes`]: text,
    [`suburb.${slug}.local`]: text,
  }
}

describe('entity coverage', () => {
  it('passes an area page that names three of its own subdivisions', () => {
    const c = doc({
      suburbs: [suburb()],
      sections: areaCopy('katy', 'We clean in Cinco Ranch, Firethorne and Seven Meadows.'),
    })
    expect(checkQuality(c)).toEqual([])
  })

  it('FAILS an area page that names fewer than three, and says how many it found', () => {
    /*
     * The load-bearing check. buildSuburbPrompt requires at least three real
     * developments by name, because that is the single strongest signal a
     * page has that it is about one place rather than any place. Nothing
     * verified the model complied.
     */
    const c = doc({
      suburbs: [suburb()],
      sections: areaCopy('katy', 'We clean homes in Cinco Ranch and across the west side.'),
    })
    const findings = checkQuality(c)
    expect(findings).toHaveLength(1)
    expect(findings[0].rule).toBe('entity-coverage')
    expect(findings[0].slot).toBe('suburb.katy')
    expect(findings[0].blocking).toBe(true)
    expect(findings[0].detail).toMatch(/1 of 4/)
  })

  it('matches a subdivision name regardless of case', () => {
    const c = doc({
      suburbs: [suburb()],
      sections: areaCopy('katy', 'cinco ranch, FIRETHORNE and Seven Meadows are all nearby.'),
    })
    expect(checkQuality(c)).toEqual([])
  })

  it('requires only as many as exist when an area has fewer than three', () => {
    /*
     * An area with two researched subdivisions can still clear the uniqueness
     * gate (scoreSuburbs only rejects ZERO outright), so demanding three of
     * two would fail a page that did everything it honestly could.
     */
    const thin = suburb({ slug: 'thin', name: 'Thin', subdivisions: ['Only One', 'And Two'] })
    const c = doc({ suburbs: [thin], sections: areaCopy('thin', 'Only One and And Two.') })
    expect(checkQuality(c)).toEqual([])
  })

  it('says nothing about an area with no subdivisions at all', () => {
    // The uniqueness gate drops these before generation, and a hand-added
    // suburbs-editor row legitimately has none. There is nothing to demand.
    const bare = suburb({ slug: 'bare', name: 'Bare', subdivisions: [] })
    expect(checkQuality(doc({ suburbs: [bare], sections: {} }))).toEqual([])
  })

  it('reports a missing area page as uncovered rather than crashing on it', () => {
    const c = doc({ suburbs: [suburb()], sections: {} })
    const findings = checkQuality(c)
    expect(findings).toHaveLength(1)
    expect(findings[0].detail).toMatch(/0 of 4/)
  })
})

describe('area code against state', () => {
  /*
   * Orlando shipped on a public URL with 346-644-6564 — a Houston area code —
   * on every page, because whoever created the city typed the wrong number
   * and nothing looked at it. The phone is the whole point of a lead-gen
   * site; a wrong one costs every call the pages would have earned.
   *
   * WARNS, never blocks. A market that has not opened yet legitimately has
   * no local line, and refusing to publish over it would be wrong. This is
   * "look at this before you commit to it", which is what the review panel
   * is for.
   */
  function withPhone(phone: string, state: string) {
    return { ...doc({ sections: { 'deep.whatIs': 'Fine.' } }), phone, state }
  }

  it('flags a number whose area code belongs to another state', () => {
    const findings = checkQuality(withPhone('346-644-6564', 'FL'))
    expect(findings).toHaveLength(1)
    expect(findings[0].rule).toBe('area-code')
    expect(findings[0].blocking).toBe(false)
    expect(findings[0].detail).toContain('346')
    expect(findings[0].detail).toContain('FL')
  })

  it('accepts a number whose area code belongs to the state', () => {
    for (const phone of ['407-555-0142', '321-555-0142', '689-555-0142']) {
      expect(checkQuality(withPhone(phone, 'FL'))).toEqual([])
    }
  })

  it('says nothing for a state it has no area codes for', () => {
    // The map only needs to catch the obvious mismatch. An absent state is a
    // gap in the map, not a finding about the city — inventing one would
    // teach an operator to ignore this check.
    expect(checkQuality(withPhone('907-555-0142', 'ZZ'))).toEqual([])
  })
})

describe('banned phrases', () => {
  it('flags a banned phrase and names both the slot and the phrase', () => {
    const c = doc({ sections: { 'deep.whatIs': 'Our home is nestled in the heart of Houston.' } })
    const findings = checkQuality(c)
    expect(findings).toHaveLength(1)
    expect(findings[0].rule).toBe('banned-phrase')
    expect(findings[0].slot).toBe('deep.whatIs')
    expect(findings[0].detail).toContain('nestled in the heart of')
  })

  it('warns rather than blocks', () => {
    // A banned phrase is a regeneration prompt, not a reason to refuse a
    // whole city — unlike a missing entity or an ignored operator fact.
    const c = doc({ sections: { 'deep.whatIs': 'Look no further.' } })
    expect(checkQuality(c)[0].blocking).toBe(false)
  })

  it('is case-insensitive', () => {
    const c = doc({ sections: { 'deep.whatIs': 'LOOK NO FURTHER.' } })
    expect(checkQuality(c)).toHaveLength(1)
  })

  it('checks array slots element by element', () => {
    const c = doc({ sections: { 'services.heroParagraphs': ['Fine.', "We've got you covered."] } })
    expect(checkQuality(c)).toHaveLength(1)
  })

  it('carries the same list the prompt forbids', () => {
    // One list, one definition. If SYSTEM_BASE and this check ever disagree,
    // the prompt forbids something nothing verifies, or this fails copy the
    // model was never told to avoid.
    expect(BANNED_PHRASES).toContain('nestled in the heart of')
    expect(BANNED_PHRASES).toContain('assertively declare')
    expect(BANNED_PHRASES).toContain('janitorial')
    expect(BANNED_PHRASES).toContain('workplace')
    expect(BANNED_PHRASES.length).toBeGreaterThan(10)
  })

  it('flags commercial drift terms as warnings', () => {
    const c = doc({ sections: { 'services.serviceIntro': 'We also take janitorial jobs in the workplace.' } })
    const findings = checkQuality(c)
    expect(findings.map((f) => f.detail)).toEqual(
      expect.arrayContaining(['contains "janitorial"', 'contains "workplace"']),
    )
    expect(findings.every((f) => f.blocking === false)).toBe(true)
  })
})

describe('slop patterns', () => {
  it('warns on an em dash or en dash without blocking', () => {
    const em = checkQuality(doc({ sections: { 'deep.whatIs': 'We clean kitchens — then baths.' } }))
    expect(em).toHaveLength(1)
    expect(em[0]).toMatchObject({ rule: 'slop-pattern', blocking: false, slot: 'deep.whatIs' })
    expect(em[0].detail).toMatch(/dash/)

    const en = checkQuality(doc({ sections: { 'deep.whatIs': 'Open 9–5 for quotes.' } }))
    expect(en[0].rule).toBe('slop-pattern')
  })

  it('warns on "not just" and "more than just" frames', () => {
    const notJust = checkQuality(doc({ sections: { 'deep.whatIs': 'We clean the whole house, not just the kitchen.' } }))
    expect(notJust[0]).toMatchObject({ rule: 'slop-pattern', blocking: false })
    expect(notJust[0].detail).toContain('not just')

    const more = checkQuality(doc({ sections: { 'deep.whatIs': 'We are more than just a maid service.' } }))
    expect(more[0].detail).toContain('more than just')
  })

  it('leaves ordinary hyphens alone', () => {
    const c = doc({ sections: { 'deep.whatIs': 'A two-story home with a well-used kitchen.' } })
    expect(checkQuality(c)).toEqual([])
  })
})

describe('findings as a whole', () => {
  it('returns blocking findings before warnings, so the first line is the one that stops publish', () => {
    const c = doc({
      suburbs: [suburb()],
      sections: { ...areaCopy('katy', 'Look no further — we clean here.') },
    })
    const findings = checkQuality(c)
    expect(findings.length).toBeGreaterThan(1)
    expect(findings[0].blocking).toBe(true)
    expect(findings[findings.length - 1].blocking).toBe(false)
  })

  it('is silent on a document that did everything right', () => {
    const c = doc({
      suburbs: [suburb()],
      ops: { crewLead: 'Maria', homesCleaned: 340 },
      sections: {
        ...areaCopy('katy', 'Cinco Ranch, Firethorne and Seven Meadows all sit west of us.'),
        'services.serviceIntro': 'Maria leads the crew that has cleaned 340 homes here.',
      },
    })
    expect(checkQuality(c)).toEqual([])
  })
})

describe('unknown place names', () => {
  it('lists a capitalised place the research never named, without blocking', () => {
    const d = doc({ suburbs: [suburb()], sections: { 'suburb.katy.local': 'Families near Oak Ridge Estates and Cinco Ranch call us every spring.' } })
    const found = checkQuality(d).filter((f) => f.rule === 'unknown-place')
    expect(found).toHaveLength(1)
    expect(found[0]).toMatchObject({ blocking: false, slot: 'suburb.katy.local' })
    expect(found[0].detail).toContain('Oak Ridge Estates')
  })

  it('does not flag the brand, the city, areas, subdivisions or service names', () => {
    const d = doc({ suburbs: [suburb()], sections: { 'suburb.katy.local': 'At Ivy Cleans our Deep Cleaning crews in Cinco Ranch serve Katy and Houston.' } })
    expect(checkQuality(d).filter((f) => f.rule === 'unknown-place')).toEqual([])
  })
})

describe('post-build SEO checks', () => {
  it('warns when copy names another Ivy Cleans city', () => {
    const c = doc({ sections: { 'services.serviceIntro': 'We also clean homes in Orlando every week.' } })
    expect(checkQuality(c).some((f) => f.rule === 'other-city')).toBe(true)
  })

  it('warns on review claims when the city has no reviews', () => {
    const c = doc({ sections: { 'services.serviceIntro': 'Read our five-star reviews from local customers.' } })
    expect(checkQuality(c).some((f) => f.rule === 'review-claim')).toBe(true)
  })

  it('warns on hours that are not the 8 AM-5 PM daily default', () => {
    const c = doc({ sections: { 'services.serviceIntro': 'Call us Monday-Friday for a quote.' } })
    expect(checkQuality(c).some((f) => f.rule === 'hours')).toBe(true)
  })

  it('warns on a sentence over 30 words', () => {
    const long =
      'We clean kitchens baths floors windows sills blinds fans vents baseboards stairs halls bedrooms closets porches garages entries rugs carpets tile wood laminate and every other reachable surface in the home today.'
    const c = doc({ sections: { 'deep.whatIs': long } })
    expect(checkQuality(c).some((f) => f.rule === 'long-sentence')).toBe(true)
  })

  it('warns on short anchors and reused anchor text', () => {
    const c = doc({
      sections: { 'suburb.katy.intro': 'Book a deep clean and a standard visit in Katy this week.' },
    })
    c.links = {
      'suburb.katy.intro': [
        { anchor: 'deep clean', href: '/services/deep-cleaning' },
        { anchor: 'standard visit in Katy this week', href: '/services/standard-cleaning' },
      ],
    }
    const findings = checkQuality(c).filter((f) => f.rule === 'anchor')
    expect(findings.length).toBeGreaterThan(0)
  })

  it('warns when an area title or H1 omits the city, or the meta is the wrong length', () => {
    const c = doc({ suburbs: [suburb()] })
    c.areaSeo = {
      katy: {
        title: 'House Cleaning in Katy',
        h1: 'Katy, TX',
        description: 'Too short.',
        neighborLinks: [],
        faqs: [],
      },
    }
    const findings = checkQuality(c).filter((f) => f.rule === 'area-seo')
    expect(findings.length).toBeGreaterThanOrEqual(3)
  })

  it('leaves Minneapolis clone copy alone', () => {
    const c = doc({ sections: { 'services.serviceIntro': 'We also clean homes in Orlando. Call Monday-Friday.' } })
    c.city = 'Minneapolis'
    expect(checkQuality(c).filter((f) => ['other-city', 'hours', 'review-claim', 'long-sentence'].includes(f.rule))).toEqual(
      [],
    )
  })
})
