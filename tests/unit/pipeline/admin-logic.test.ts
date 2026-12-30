import { readFileSync } from 'node:fs'
// tests/unit/pipeline/admin-logic.test.ts
/*
 * The admin's behaviour, tested where it actually lives.
 *
 * the console's actions.ts files carry the 'use server'
 * directive, which makes them Next RPC endpoints rather than
 * importable modules — vitest cannot call them without standing up the framework.
 * So every decision the admin makes lives in src/server/pipeline/admin-logic/ and
 * is exercised here directly; the actions file adds only redirect() and
 * revalidatePath() on top, and the first test below pins that separation by
 * proving admin-logic imports nothing from next/.
 *
 * NO live API calls: STUB_MODEL=1 is set for the whole file, so makeClient()
 * returns the StubModelClient reading tests/fixtures/stub-pipeline.json.
 *
 * All keys are prefixed `ztest-`; afterAll deletes their draft and content
 * files and restores content/_cities.json and content/_domains.json to the
 * bytes they had before the run.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  cityKeyStatusLogic,
  createDraftFromFields,
  listLeftOutLogic,
  putBackClaimLogic,
  finalizeLogic,
  getProgressLogic,
  isStageId,
  listCities,
  listSiteSummaries,
  MAX_REVIEWS,
  MAX_REVIEWS_LENGTH,
  normalizeSuburbs,
  parseReviews,
  parseZips,
  pendingItemsLogic,
  publishLogic,
  regenerateLogic,
  runStageLogic,
  readMarketLogic,
  recordUsage,
  readOpsLogic,
  updateContactLogic,
  updateOpsLogic,
  updateSuburbsLogic,
} from '@/server/pipeline/admin-logic'
import { loadDraft } from '@/server/content/drafts'
import { getCity, revalidateCity } from '@/server/content/store'
import { validateCityContent } from '@/server/content/validate'
import { STAGE_IDS } from '@/server/pipeline/stages'

const CONTENT_DIR = path.join(process.cwd(), 'content')
const DRAFTS_DIR = path.join(CONTENT_DIR, '_drafts')
const CITIES_JSON = path.join(CONTENT_DIR, '_cities.json')
const DOMAINS_JSON = path.join(CONTENT_DIR, '_domains.json')

/** Every key this file may create; afterAll cleans all of them unconditionally. */
const KEYS = ['ztest-adminville', 'ztest-editville', 'ztest-opsville'] as const
const CITY_NAMES: Record<(typeof KEYS)[number], string> = {
  'ztest-adminville': 'Ztest Adminville',
  'ztest-editville': 'Ztest Editville',
  'ztest-opsville': 'Ztest Opsville',
}

function draftPath(key: string): string {
  return path.join(DRAFTS_DIR, `${key}.json`)
}
function cityPath(key: string): string {
  return path.join(CONTENT_DIR, `${key}.json`)
}
function progressPath(key: string): string {
  return path.join(DRAFTS_DIR, `${key}.progress.json`)
}

async function wipe(key: string): Promise<void> {
  await rm(draftPath(key), { force: true })
  await rm(cityPath(key), { force: true })
  await rm(progressPath(key), { force: true })
  revalidateCity(key)
}

// new sites start with the main site's recruiting settings (covered by its own test); these compare the operator's own fields
function opsOf<T extends { recruiting?: unknown }>(ops: T | undefined): Omit<T, 'recruiting'> | undefined {
  if (!ops) return undefined
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { recruiting, ...rest } = ops
  return Object.keys(rest).length ? rest : undefined
}

/** Fresh draft for `key`, with the same well-formed form input every time. */
async function freshDraft(key: (typeof KEYS)[number]) {
  await wipe(key)
  return createDraftFromFields({
    city: CITY_NAMES[key],
    state: 'mn',
    phone: '(612) 555-0142',
    address: '1 Fixture Way',
  })
}

// "Every stage" here means every SINGLE-CALL stage. suburb and service each
// make one model call per item, are resumable inside themselves, and are
// driven one item per request by the admin — the tests that need them run
// them explicitly. Same split as tests/unit/pipeline/stages.test.ts's RUNNABLE_STAGES.
const RUNNABLE_STAGE_IDS = STAGE_IDS.filter((id) => id !== 'suburb' && id !== 'service')

async function runAllStages(key: string): Promise<void> {
  for (const stage of RUNNABLE_STAGE_IDS) {
    const result = await runStageLogic(key, stage)
    expect(result).toEqual({ ok: true })
  }
}

let citiesSnapshot: string
let domainsSnapshot: string
let priorStubModel: string | undefined

beforeAll(async () => {
  priorStubModel = process.env.STUB_MODEL
  process.env.STUB_MODEL = '1'
  citiesSnapshot = await readFile(CITIES_JSON, 'utf-8')
  domainsSnapshot = await readFile(DOMAINS_JSON, 'utf-8')
})

afterAll(async () => {
  for (const key of KEYS) await wipe(key)
  await writeFile(CITIES_JSON, citiesSnapshot, 'utf-8')
  await writeFile(DOMAINS_JSON, domainsSnapshot, 'utf-8')

  if (priorStubModel === undefined) delete process.env.STUB_MODEL
  else process.env.STUB_MODEL = priorStubModel

  const content = await readdir(CONTENT_DIR)
  const drafts = await readdir(DRAFTS_DIR)
  for (const key of KEYS) {
    expect(content).not.toContain(`${key}.json`)
    expect(drafts).not.toContain(`${key}.json`)
    expect(drafts).not.toContain(`${key}.progress.json`)
  }
  // The two indexes must come out byte-identical, not merely key-equivalent:
  // they are statically imported into the proxy bundle.
  expect(await readFile(CITIES_JSON, 'utf-8')).toBe(citiesSnapshot)
  expect(await readFile(DOMAINS_JSON, 'utf-8')).toBe(domainsSnapshot)
})

describe('framework independence', () => {
  it('admin-logic imports nothing from next/ — which is why this file can import it', async () => {
    const dir = path.join(process.cwd(), 'src/server/pipeline/admin-logic')
    const files = (await readdir(dir)).filter((f) => f.endsWith('.ts'))
    expect(files.length).toBe(9)
    for (const file of files) {
      const source = await readFile(path.join(dir, file), 'utf-8')
      // Anchored to a line-initial `import`, so the rule can be *described* in a
      // comment in that file without the description tripping this assertion.
      expect(source).not.toMatch(/^import[^\n]*['"]next(\/|['"])/m)
      expect(source).not.toMatch(/^[^\n]*require\(['"]next/m)
    }
    // And the module really did load in a bare node environment:
    expect(typeof listCities).toBe('function')
    expect(typeof runStageLogic).toBe('function')
  })

  it('guards the stage id crossing the action boundary', () => {
    for (const stage of STAGE_IDS) expect(isStageId(stage)).toBe(true)
    expect(isStageId('nonsense')).toBe(false)
    expect(isStageId('__proto__')).toBe(false)
  })
})

describe('createDraftFromFields', () => {
  const KEY = 'ztest-adminville'

  beforeEach(async () => {
    await wipe(KEY)
  })

  it('derives the facts and writes the sidecar', async () => {
    const result = await createDraftFromFields({
      city: '  Ztest Adminville  ',
      state: 'mn',
      phone: '(612) 555-0142',
      address: '1 Fixture Way',
      })
    expect(result).toEqual({ ok: true, key: KEY })

    const draft = await loadDraft(KEY)
    expect(draft.facts).toMatchObject({
      city: 'Ztest Adminville',
      state: 'MN',
      stateName: 'Minnesota',
      phone: '612-555-0142',
      phoneDisplay: '(612) 555-0142',
      phoneHref: 'tel:6125550142',
      address: '1 Fixture Way',
      })
    expect(draft.done).toEqual([])
    expect(draft.sections).toEqual({})
  })

  it('stores a service-area business with no street address', async () => {
    const result = await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'mn',
      phone: '(612) 555-0142',
      address: 'should be ignored',
      serviceAreaBusiness: 'on',
    })
    expect(result).toEqual({ ok: true, key: KEY })
    const draft = await loadDraft(KEY)
    expect(draft.facts.address).toBeUndefined()
    expect(draft.facts.ops?.serviceAreaBusiness).toBe(true)
    expect(draft.facts.serviceAreaBusiness).toBe(true)
  })

  it('starts every new site with the main site recruiting settings', async () => {
    const main = JSON.parse(readFileSync(path.join(process.cwd(), 'content', 'minneapolis.json'), 'utf8'))
    const result = await createDraftFromFields({ city: 'Ztest Adminville', state: 'mn', phone: '(612) 555-0142' })
    expect(result).toEqual({ ok: true, key: KEY })
    const draft = await loadDraft(KEY)
    expect(draft.facts.ops?.recruiting).toEqual(main.ops.recruiting)
  })

  it('refuses a site in a blocked state and stores nothing', async () => {
    for (const state of ['California', 'ma', 'NJ', 'Connecticut', 'vt']) {
      const result = await createDraftFromFields({ city: 'Ztest Adminville', state, phone: '(612) 555-0142' })
      expect(result.ok, state).toBe(false)
      if (!result.ok) expect(result.error).toMatch(/^Ivy Cleans does not build sites or recruiting pages in /)
    }
    expect((await cityKeyStatusLogic('Ztest Adminville')).free).toBe(true)
  })

  it('strips whatever formatting the operator typed around the ten digits', async () => {
    const result = await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'MN',
      phone: ' 612.555.0142 ',
    })
    expect(result).toEqual({ ok: true, key: KEY })
    expect((await loadDraft(KEY)).facts.phoneHref).toBe('tel:6125550142')
  })

  it('omits blank optional fields rather than storing empty strings', async () => {
    await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'MN',
      phone: '6125550142',
      address: '   ',
    })
    const { facts } = await loadDraft(KEY)
    expect(facts.address).toBeUndefined()
  })

  it('returns the error instead of throwing it across the action boundary', async () => {
    const badPhone = await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'MN',
      phone: '612-555-014',
    })
    expect(badPhone.ok).toBe(false)
    expect(badPhone.ok === false && badPhone.error).toMatch(/10 digits/)

    const badState = await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'ZZ',
      phone: '6125550142',
    })
    expect(badState.ok).toBe(false)
    // Names the bad value AND both accepted forms: the operator can fix it
    // from the message without going to look up what the field wants.
    expect(badState.ok === false && badState.error).toMatch(/unrecognised state/)
    expect(badState.ok === false && badState.error).toMatch(/two-letter code.*full state name/)

    // Nothing was written by either failure.
    await expect(loadDraft(KEY)).rejects.toThrow(/unknown draft/)
  })

  it('refuses a second draft for a city that already has one', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    const again = await createDraftFromFields({
      city: 'Ztest Adminville',
      state: 'MN',
      phone: '6125550142',
    })
    expect(again).toEqual({ ok: false, error: 'a draft already exists for "ztest-adminville"' })
  })
})

describe('stage run → finalize → publish', () => {
  const KEY = 'ztest-adminville'

  beforeAll(async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
  })

  it('runs both single-call stages through the stub client', async () => {
    await runAllStages(KEY)
    const draft = await loadDraft(KEY)
    expect(draft.done).toEqual([...RUNNABLE_STAGE_IDS])
    expect(Object.keys(draft.sections)).toHaveLength(7)
    expect(draft.research?.zips).toEqual(['55401', '55402'])
  })

  // Task 18: finalizeLogic (below) now requires every surviving area's three
  // suburb.<slug>.* slots, so the shared KEY draft the rest of this describe
  // builds on needs the suburb stage run too, not just the three
  // RUNNABLE_STAGE_IDS above.
  it('runs the suburb and service stages too, completing every stage the pipeline defines', async () => {
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    const draft = await loadDraft(KEY)
    expect(draft.done.slice().sort()).toEqual([...STAGE_IDS].slice().sort())
  })

  it('is a no-op on a stage that already ran', async () => {
    const before = JSON.stringify(await loadDraft(KEY))
    expect(await runStageLogic(KEY, 'front')).toEqual({ ok: true })
    expect(JSON.stringify(await loadDraft(KEY))).toBe(before)
  })

  it('surfaces a stage failure as a message, not an exception', async () => {
    // 'research' has not run for this key, so 'front' has nothing to consume.
    await wipe('ztest-editville')
    await freshDraft('ztest-editville')
    const result = await runStageLogic('ztest-editville', 'front')
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.error).toMatch(/research stage has not completed/)
  })

  it('finalizes into a valid, registered city document', async () => {
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const doc = validateCityContent(JSON.parse(await readFile(cityPath(KEY), 'utf-8')))
    expect(doc.city).toBe('Ztest Adminville')
    expect(doc.status).toBe('draft')
    expect(doc.phone).toBe('612-555-0142')
    expect(doc.research.conditions.map((c) => c.condition)).toEqual([
      'Six months of test season followed by six months of assertions',
      'Internal QA note — placeholder parcel risk data',
    ])

    const keys = JSON.parse(await readFile(CITIES_JSON, 'utf-8')) as string[]
    expect(keys).toContain(KEY)
    // The sidecar survives finalize — regenerate still has to work.
    await expect(loadDraft(KEY)).resolves.toBeDefined()
  })

  it('reports what is missing when a draft is finalized too early', async () => {
    const result = await finalizeLogic('ztest-editville')
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.error).toMatch(/missing research/)
  })

  it('publishes: status live, host mapped lowercase, sidecar retired', async () => {
    expect(await publishLogic(KEY, 'Ztest-Admin.Example')).toEqual({ ok: true })

    const doc = await getCity(KEY)
    expect(doc.status).toBe('live')
    expect(doc.domain).toBe('ztest-admin.example')

    const domains = JSON.parse(await readFile(DOMAINS_JSON, 'utf-8')) as {
      hosts: Record<string, string>
    }
    expect(domains.hosts['ztest-admin.example']).toBe(KEY)

    await expect(loadDraft(KEY)).rejects.toThrow(/unknown draft/)
  })

  it('treats a blank domain field as "no domain"', async () => {
    // The publish form submits '' when the operator leaves the box empty; that
    // must not become a host entry keyed on the empty string.
    const before = JSON.parse(await readFile(DOMAINS_JSON, 'utf-8')) as {
      hosts: Record<string, string>
    }
    expect(await publishLogic(KEY, '   ')).toEqual({ ok: true })
    const after = JSON.parse(await readFile(DOMAINS_JSON, 'utf-8')) as {
      hosts: Record<string, string>
    }
    expect(Object.keys(after.hosts)).toEqual(Object.keys(before.hosts))
    expect(after.hosts['']).toBeUndefined()
  })
})

describe('normalizeSuburbs', () => {
  it('cleans slugs, fills a blank slug from the name, and drops empties and duplicates', () => {
    expect(
      normalizeSuburbs([
        { name: '  Mock Hollow ', slug: ' Cleaning-Services-Mock Hollow ' },
        { name: 'Mock Hollow Again', slug: 'cleaning--services--mock--hollow' },
        { name: 'Fixture Heights', slug: '' },
        { name: '', slug: 'nameless' },
        { name: 'Punctuation Only', slug: '!!!' },
      ]),
    ).toEqual([
      { name: 'Mock Hollow', slug: 'cleaning-services-mock-hollow' },
      { name: 'Fixture Heights', slug: 'fixture-heights' },
    ])
  })
})

describe('updateSuburbsLogic', () => {
  const KEY = 'ztest-editville'

  const EDITED = [
    { name: 'North Stubville', slug: 'House_Cleaning North Stubville' },
    { name: 'New Area', slug: '' },
  ]

  beforeEach(async () => {
    await freshDraft(KEY)
  })

  it('edits the draft sidecar when only a draft exists', async () => {
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })

    expect(await updateSuburbsLogic(KEY, EDITED)).toEqual({ ok: true })

    const draft = await loadDraft(KEY)
    expect(draft.research?.suburbs).toEqual([
      {
        name: 'North Stubville',
        slug: 'house-cleaning-north-stubville',
        subdivisions: [
          'Assertion Acres',
          'Mock Meadows',
          'Fixture Court',
          'Stub Village Estates',
          'Placeholder Heights',
          'Canned Creek',
        ],
        housingCharacter: 'Mock bungalows from the fixture era, mostly one story, with small fenced yards.',
        neighbors: [],
        conditions: [],
      },
      { name: 'New Area', slug: 'new-area', subdivisions: [], housingCharacter: '', conditions: [], neighbors: [] },
    ])
    // The rest of the research object is untouched.
    expect(draft.research?.zips).toEqual(['55401', '55402'])
  })

  it('edits the published document too, so the preview renders the change', async () => {
    await runAllStages(KEY)
    // Task 18: finalizeLogic now requires every surviving area's suburb
    // slots, so the suburb stage has to run before finalize can succeed.
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    expect(await updateSuburbsLogic(KEY, EDITED)).toEqual({ ok: true })

    // src/site/data/areas.ts maps research.suburbs off the city DOCUMENT, so this
    // is the copy the preview actually renders.
    const doc = await getCity(KEY)
    expect(doc.research.suburbs).toEqual([
      {
        name: 'North Stubville',
        slug: 'house-cleaning-north-stubville',
        subdivisions: [
          'Assertion Acres',
          'Mock Meadows',
          'Fixture Court',
          'Stub Village Estates',
          'Placeholder Heights',
          'Canned Creek',
        ],
        housingCharacter: 'Mock bungalows from the fixture era, mostly one story, with small fenced yards.',
        neighbors: [],
        conditions: [],
      },
      { name: 'New Area', slug: 'new-area', subdivisions: [], housingCharacter: '', conditions: [], neighbors: [] },
    ])
    // ...and the sidecar stayed in step, so a later regenerate/finalize does
    // not resurrect the old list.
    expect((await loadDraft(KEY)).research?.suburbs).toEqual(doc.research.suburbs)
  })

  it('refuses an empty list rather than publishing a city with no service areas', async () => {
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    const result = await updateSuburbsLogic(KEY, [{ name: '   ', slug: '' }])
    expect(result).toEqual({ ok: false, error: 'at least one suburb with a name is required' })
  })

  it('reports a key that has neither a draft nor a document', async () => {
    const result = await updateSuburbsLogic('ztest-nowhere', [{ name: 'X', slug: 'x' }])
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.error).toMatch(/no draft research or published document/)
  })

  it('refuses a row whose slug is reserved by an existing static route, naming the slug', async () => {
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })

    const result = await updateSuburbsLogic(KEY, [{ name: 'FAQ Town', slug: 'faq' }])
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.error).toMatch(/"faq"/)
    expect(result.ok === false && result.error).toMatch(/reserved/)

    // The rejected row must not have overwritten the draft's research.
    const draft = await loadDraft(KEY)
    expect(draft.research?.suburbs).not.toEqual([{ name: 'FAQ Town', slug: 'faq' }])
  })

  it('only guards the slug, not the name — a row named "Contact" with a distinct slug still passes', async () => {
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })

    expect(
      await updateSuburbsLogic(KEY, [{ name: 'Contact', slug: 'contact-heights' }]),
    ).toEqual({ ok: true })

    const draft = await loadDraft(KEY)
    expect(draft.research?.suburbs).toEqual([
      { name: 'Contact', slug: 'contact-heights', subdivisions: [], housingCharacter: '', conditions: [], neighbors: [] },
    ])
  })
})

/*
 * Regression coverage for the research-wipe bug (feature 9): the editor
 * sends {name, slug} rows only, and updateSuburbsLogic used to spread that
 * straight over research.suburbs, discarding subdivisions/housingCharacter/
 * conditions on every save. These seed research.suburbs directly on the
 * draft rather than going through runStageLogic('research') — the research
 * stage's own schema validation is broken independently of this fix (Task
 * 5/6 changed ResearchSchema but tests/fixtures/stub-pipeline.json was not
 * updated to match, which is out of scope here; see the existing
 * updateSuburbsLogic tests above, which now fail at that same
 * runStageLogic('research') call for that unrelated reason).
 */
describe('updateSuburbsLogic — merge behaviour (feature 9 fix)', () => {
  const KEY = 'ztest-editville'

  const KATY_RESEARCH = {
    suburbs: [
      {
        name: 'Katy',
        slug: 'katy',
        subdivisions: ['Cinco Ranch', 'Firethorne', 'Cross Creek Ranch'],
        housingCharacter: 'Mostly 2000s-built single-family homes on large lots, heavy HOA presence.',
        neighbors: [],
        conditions: [
          { condition: 'expansive clay soil', implication: 'seasonal foundation cracking', copySafe: true },
        ],
      },
    ],
    conditions: [],
    zips: ['00001'],
    keywords: ['house cleaning katy'],
  }

  beforeEach(async () => {
    await freshDraft(KEY)
    const draft = await loadDraft(KEY)
    draft.research = KATY_RESEARCH
    const { saveDraft } = await import('@/server/content/drafts')
    await saveDraft(KEY, draft)
  })

  it('keeps researched fields when an operator saves the suburbs editor', async () => {
    expect(await updateSuburbsLogic(KEY, [{ name: 'Katy', slug: 'katy' }])).toEqual({ ok: true })

    const after = await loadDraft(KEY)
    expect(after.research!.suburbs[0].subdivisions).toEqual([
      'Cinco Ranch',
      'Firethorne',
      'Cross Creek Ranch',
    ])
    expect(after.research!.suburbs[0].housingCharacter).toBe(KATY_RESEARCH.suburbs[0].housingCharacter)
    expect(after.research!.suburbs[0].conditions).toEqual(KATY_RESEARCH.suburbs[0].conditions)
  })

  it('gives an operator-added row empty research instead of inheriting another area’s', async () => {
    expect(
      await updateSuburbsLogic(KEY, [
        { name: 'Katy', slug: 'katy' },
        { name: 'Fulshear', slug: 'fulshear' },
      ]),
    ).toEqual({ ok: true })

    const after = await loadDraft(KEY)
    expect(after.research!.suburbs[1].subdivisions).toEqual([])
    expect(after.research!.suburbs[1].housingCharacter).toBe('')
    expect(after.research!.suburbs[1].conditions).toEqual([])
    // Katy itself must be untouched by Fulshear's addition.
    expect(after.research!.suburbs[0].subdivisions).toEqual(KATY_RESEARCH.suburbs[0].subdivisions)
  })

  it('renaming an area without changing its slug keeps the old research (documented consequence)', async () => {
    expect(await updateSuburbsLogic(KEY, [{ name: 'Cypress', slug: 'katy' }])).toEqual({ ok: true })

    const after = await loadDraft(KEY)
    expect(after.research!.suburbs[0].name).toBe('Cypress')
    expect(after.research!.suburbs[0].subdivisions).toEqual(KATY_RESEARCH.suburbs[0].subdivisions)
  })
})

describe('parseZips', () => {
  it('accepts the separators an operator actually pastes', () => {
    expect(parseZips('77002, 77003 77004\n77005')).toEqual(['77002', '77003', '77004', '77005'])
  })

  it('drops anything that is not exactly five digits rather than guessing', () => {
    // A malformed ZIP is a visible error on a live page.
    expect(parseZips('77002, 7700, 770021, abcde, 77003')).toEqual(['77002', '77003'])
  })

  it('deduplicates and sorts', () => {
    expect(parseZips('77003 77002 77003')).toEqual(['77002', '77003'])
  })

  it('returns [] for blank or missing input', () => {
    expect(parseZips(undefined)).toEqual([])
    expect(parseZips('   ')).toEqual([])
  })
})

describe('parseReviews', () => {
  it('parses one review per line, fields separated by pipes', () => {
    const r = parseReviews('They got the grout white again. | Maria | Cinco Ranch')
    expect(r).toEqual({
      ok: true,
      reviews: [{ quote: 'They got the grout white again.', firstName: 'Maria', area: 'Cinco Ranch' }],
    })
  })

  it('accepts an optional fourth field as the date', () => {
    const r = parseReviews('Best clean we have had. | Dan | Telfair | 2025-06')
    expect(r).toEqual({
      ok: true,
      reviews: [
        { quote: 'Best clean we have had.', firstName: 'Dan', area: 'Telfair', date: '2025-06' },
      ],
    })
  })

  it('strips one surrounding pair of quote marks, straight or typographic', () => {
    // Operators paste reviews with the quotes already around them. The marks
    // are presentation, not part of what the customer said.
    const r = parseReviews('"On time, every time." | Ana | Katy\n\u201cWorth it.\u201d | Joe | Pearland')
    expect(r).toEqual({
      ok: true,
      reviews: [
        { quote: 'On time, every time.', firstName: 'Ana', area: 'Katy' },
        { quote: 'Worth it.', firstName: 'Joe', area: 'Pearland' },
      ],
    })
  })

  it('keeps commas and dashes inside the quote', () => {
    // Why the separator is a pipe and not a comma or an em dash: real reviews
    // are full of both, and splitting on them would mangle the quote.
    const r = parseReviews('Fast, thorough \u2014 and they came back. | Ana | Katy')
    expect(r).toEqual({
      ok: true,
      reviews: [
        { quote: 'Fast, thorough \u2014 and they came back.', firstName: 'Ana', area: 'Katy' },
      ],
    })
  })

  it('ignores blank lines and surrounding whitespace', () => {
    const r = parseReviews('\n  Spotless. | Ana | Katy  \n\n')
    expect(r).toEqual({ ok: true, reviews: [{ quote: 'Spotless.', firstName: 'Ana', area: 'Katy' }] })
  })

  it('returns no reviews for blank or missing input', () => {
    expect(parseReviews(undefined)).toEqual({ ok: true, reviews: [] })
    expect(parseReviews('   \n  ')).toEqual({ ok: true, reviews: [] })
  })

  it('REJECTS a line with a missing field instead of dropping it', () => {
    // Unlike a malformed ZIP, a review is a paragraph a human typed once.
    // Dropping it silently loses the one fact a competitor cannot reproduce.
    const r = parseReviews('Spotless. | Ana | Katy\nGreat job. | Joe')
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain('line 2')
  })

  it('REJECTS a line whose quote, name or area is empty', () => {
    const r = parseReviews('Spotless. |  | Katy')
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain('line 1')
  })

  it('REJECTS a line with an extra pipe rather than guessing which field it belongs to', () => {
    const r = parseReviews('Spotless | and fast. | Ana | Katy | 2025-06')
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain('line 1')
  })

  it('reports the line number of the FIRST bad line, counting blank lines', () => {
    // The operator is looking at a textarea; the number has to match what
    // their cursor is on, so blank lines count.
    const r = parseReviews('Spotless. | Ana | Katy\n\nGreat job. | Joe')
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain('line 3')
  })

  it('refuses more than MAX_REVIEWS rather than silently truncating', () => {
    const many = Array.from({ length: MAX_REVIEWS + 1 }, (_, i) => `Quote ${i}. | Ana | Katy`).join('\n')
    const r = parseReviews(many)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain(String(MAX_REVIEWS))
  })

  it('refuses an oversized body, because this crosses an untrusted RPC boundary', () => {
    // Same threat model sites/logic.ts states for MAX_RAW_LENGTH: any signed-in
    // caller can post here directly with no page ever rendered.
    const r = parseReviews('x'.repeat(MAX_REVIEWS_LENGTH + 1))
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain('too long')
  })
})

describe('the ops block through the form', () => {
  const KEY = 'ztest-opsville'

  beforeEach(async () => {
    await wipe(KEY)
  })

  it('carries what the operator filled in onto the draft', async () => {
    const r = await createDraftFromFields({
      city: 'Ztest Opsville',
      state: 'MN',
      phone: '(612) 555-0142',
      zips: '55401, 55402',
      servingSince: '2024-03',
      crewLead: 'Maria',
      homesCleaned: '340',
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return

    const draft = await loadDraft(r.key)
    expect(opsOf(draft.facts.ops)).toEqual({
      zips: ['55401', '55402'],
      servingSince: '2024-03',
      crewLead: 'Maria',
      homesCleaned: 340,
    })
    await wipe(r.key)
  })

  it('omits ops entirely when the operator filled in none of it', async () => {
    // An empty object would satisfy `!== undefined` and put a meaningless
    // `ops: {}` on every draft that never used the fields.
    const r = await createDraftFromFields({
      city: 'Ztest Opsville',
      state: 'MN',
      phone: '(612) 555-0142',
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(opsOf((await loadDraft(r.key)).facts.ops)).toBeUndefined()
    await wipe(r.key)
  })

  /*
   * Reviews are NOT part of this path any more. A review cannot exist before
   * a crew has cleaned a house, so /admin/new stopped asking; the field lives
   * on the settings screen. parseReviews has its own unit tests above, and
   * 'editing the ops block after creation' covers both storing them and
   * rejecting a malformed line.
   */
  it('keeps the fields that were filled and skips the ones that were not', async () => {
    const r = await createDraftFromFields({
      city: 'Ztest Opsville',
      state: 'MN',
      phone: '(612) 555-0142',
      crewLead: 'Maria',
      crewSize: '',
      homesCleaned: 'not a number',
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(opsOf((await loadDraft(r.key)).facts.ops)).toEqual({ crewLead: 'Maria' })
    await wipe(r.key)
  })
})

describe('pendingItemsLogic: suburb', () => {
  const KEY = 'ztest-editville'

  it('lists the areas the suburb stage still owes, so the client can drive one request each', async () => {
    await freshDraft(KEY)
    await runStageLogic(KEY, 'research')
    await runStageLogic(KEY, 'verify')

    const before = await pendingItemsLogic(KEY, 'suburb')
    expect(before.ok).toBe(true)
    if (!before.ok) return
    expect(before.items.length).toBeGreaterThan(0)
    // every entry carries what the progress display needs
    for (const a of before.items) {
      expect(typeof a.slug).toBe('string')
      expect(typeof a.name).toBe('string')
    }

    // writing one area removes exactly that area from the list, so a resume
    // pays for only what is left
    const first = before.items[0]
    await runStageLogic(KEY, 'suburb', first.slug)

    const after = await pendingItemsLogic(KEY, 'suburb')
    expect(after.ok).toBe(true)
    if (!after.ok) return
    expect(after.items.map((a) => a.slug)).not.toContain(first.slug)
    expect(after.items).toHaveLength(before.items.length - 1)
  })

  it('returns an empty list before research has run rather than failing', async () => {
    await freshDraft(KEY)
    const r = await pendingItemsLogic(KEY, 'suburb')
    expect(r).toEqual({ ok: true, items: [] })
  })
})

describe('pendingItemsLogic: service', () => {
  const KEY = 'ztest-editville'

  it('lists the service pages the stage still owes, so the client can drive one request each', async () => {
    /*
     * Same reason as the suburb list: six model calls inside one server
     * action is minutes, and a serverless function is killed long before
     * that. The client needs the list to drive the loop.
     */
    await freshDraft(KEY)
    await runStageLogic(KEY, 'research')
    await runStageLogic(KEY, 'verify')

    const before = await pendingItemsLogic(KEY, 'service')
    expect(before.ok).toBe(true)
    if (!before.ok) return
    expect(before.items).toHaveLength(6)
    for (const svc of before.items) {
      expect(typeof svc.slug).toBe('string')
      // the display name, so the progress line reads "Airbnb & Short-Term
      // Rental Cleaning" rather than a slug
      expect(svc.name.length).toBeGreaterThan(0)
      expect(svc.name).not.toBe(svc.slug)
    }

    // writing one removes exactly that one, so a resume pays only for what
    // is left
    const first = before.items[0]
    await runStageLogic(KEY, 'service', first.slug)

    const after = await pendingItemsLogic(KEY, 'service')
    expect(after.ok).toBe(true)
    if (!after.ok) return
    expect(after.items.map((x) => x.slug)).not.toContain(first.slug)
    expect(after.items).toHaveLength(before.items.length - 1)
  })

  it('never offers the bespoke move-out page, which owns no slot', async () => {
    await freshDraft(KEY)
    const r = await pendingItemsLogic(KEY, 'service')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.items.map((x) => x.slug)).not.toContain('move-in-move-out-cleaning')
  })

  it('lists every service before research has run, unlike the suburb loop', async () => {
    // Service slots do not depend on research -- the same seven services
    // exist in every city -- so the list is known from creation. (The stage
    // itself still needs research for the conditions it writes from.)
    await freshDraft(KEY)
    const r = await pendingItemsLogic(KEY, 'service')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.items).toHaveLength(6)
  })
})

// the generate screen's loop: one request per owed item, then one to mark the stage done
async function runItemsAsTheClientDoes(key: string, stage: 'suburb' | 'service'): Promise<void> {
  const pending = await pendingItemsLogic(key, stage)
  if (!pending.ok) throw new Error(pending.error)
  for (const item of pending.items) expect(await runStageLogic(key, stage, item.slug)).toEqual({ ok: true })
  expect(await runStageLogic(key, stage)).toEqual({ ok: true })
}

describe('regenerateLogic', () => {
  const KEY = 'ztest-editville'

  // 'stage run → finalize → publish' above leaves ztest-adminville LIVE and
  // never retires it — deliberately, listCities' own beforeEach re-wipes it
  // before touching it again. Every STUB_MODEL city carries the identical
  // canned "Stubville" copy (see stub-pipeline.json's header comment), so
  // once publishCity refuses duplicate content, that leftover live sibling
  // would make every publishLogic() call below collide with itself.
  beforeEach(async () => {
    await wipe('ztest-adminville')
  })

  it('re-runs one stage and reports success through the result shape', async () => {
    await freshDraft(KEY)
    await runAllStages(KEY)

    const draft = await loadDraft(KEY)
    draft.sections['service.deep-cleaning.local'] = 'STALE'
    const { saveDraft } = await import('@/server/content/drafts')
    await saveDraft(KEY, draft)

    expect(await regenerateLogic(KEY, 'service')).toEqual({ ok: true })
    expect((await loadDraft(KEY)).sections['service.deep-cleaning.local']).toBeUndefined()
    await runItemsAsTheClientDoes(KEY, 'service')
    const rewritten = (await loadDraft(KEY)).sections['service.deep-cleaning.local']
    expect(rewritten).toBeTruthy()
    expect(rewritten).not.toBe('STALE')
  })

  it('clears downstream copy when research is regenerated', async () => {
    await freshDraft(KEY)
    await runAllStages(KEY)

    expect(await regenerateLogic(KEY, 'research')).toEqual({ ok: true })

    const draft = await loadDraft(KEY)
    expect(draft.done).toEqual([])
    expect(draft.sections['service.deep-cleaning.local']).toBeUndefined()
  })

  it('cannot demote a LIVE city, even with a sidecar left over from a partial publish', async () => {
    /*
     * The review screen hides Regenerate once a city is published, because
     * publish retires the sidecar. That is a UI condition, and a publish
     * interrupted between "write the live document" and "delete the sidecar"
     * breaks it — the buttons come back on a city that is already serving
     * traffic. This reconstructs exactly that state and drives the panel's
     * real sequence (regenerate a stage, then finalize) against it. The city
     * must still be live afterwards with its domain intact: the guard lives in
     * finalizeDraft, not in the screen that happens to call it.
     */
    await freshDraft(KEY)
    await runAllStages(KEY)
    // Task 18: finalizeLogic now requires every surviving area's suburb
    // slots, so the suburb stage has to run before finalize can succeed.
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const sidecar = await loadDraft(KEY)
    expect(await publishLogic(KEY, 'ztest-partial.example')).toEqual({ ok: true })
    const { saveDraft } = await import('@/server/content/drafts')
    await saveDraft(KEY, sidecar) // the delete that never happened
    expect((await getCity(KEY)).status).toBe('live')

    expect(await regenerateLogic(KEY, 'service')).toEqual({ ok: true })
    await runItemsAsTheClientDoes(KEY, 'service')
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const doc = await getCity(KEY)
    expect(doc.status).toBe('live')
    expect(doc.domain).toBe('ztest-partial.example')
    expect(doc.sections['service.deep-cleaning.local']).toBeTruthy()
  })
})

describe('getProgressLogic', () => {
  const KEY = 'ztest-editville'

  beforeEach(async () => {
    await freshDraft(KEY)
  })

  it('getProgressLogic returns events, done, and research lists after research runs', async () => {
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })

    const snap = await getProgressLogic(KEY)
    expect(snap.ok).toBe(true)
    if (snap.ok) {
      expect(snap.done).toContain('research')
      expect(snap.events.length).toBeGreaterThan(0)
      expect(snap.research?.suburbs.length).toBeGreaterThan(0)
      expect(typeof snap.research?.suburbs[0]).toBe('string') // names, not objects
    }
  })

  it('getProgressLogic on an unknown key returns ok:false', async () => {
    const snap = await getProgressLogic('no-such-city')
    expect(snap.ok).toBe(false)
  })
})

describe('listCities', () => {
  const KEY = 'ztest-adminville'

  function row(rows: Awaited<ReturnType<typeof listCities>>, key: string) {
    return rows.find((r) => r.key === key)
  }

  beforeEach(async () => {
    await wipe('ztest-editville')
    await wipe(KEY)
  })

  it('always carries the shipped cities with their document status', async () => {
    const rows = await listCities()
    expect(row(rows, 'minneapolis')).toMatchObject({ city: 'Minneapolis', status: 'live' })
    expect(row(rows, 'houston')).toMatchObject({ city: 'Houston', status: 'draft' })
  })

  it('labels a part-run sidecar GENERATING with its stage count', async () => {
    await freshDraft(KEY)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })

    expect(row(await listCities(), KEY)).toMatchObject({
      city: 'Ztest Adminville',
      status: 'generating',
      hasDraft: true,
      doneCount: 1,
    })
  })

  // listCities' own logic (src/server/pipeline/admin-logic/) only flips to
  // 'draft-unfinalized' once ALL of STAGE_IDS are done. runAllStages here
  // deliberately tops out at RUNNABLE_STAGE_IDS (research/front/deep, not
  // suburb) so this test can exercise the genuinely-partial state: a draft
  // that has run the single-call stages is still, correctly, 'generating'.
  it('labels a sidecar that ran only the single-call stages as still GENERATING', async () => {
    await freshDraft(KEY)
    await runAllStages(KEY)

    expect(row(await listCities(), KEY)).toMatchObject({
      status: 'generating',
      hasDraft: true,
      doneCount: 4,
    })
  })

  it('merges the two sources once finalized: document status wins, sidecar flagged', async () => {
    await freshDraft(KEY)
    await runAllStages(KEY)
    // finalizeLogic requires every surviving area's suburb slots AND every
    // template service's local slot, so both multi-call stages have to run
    // before finalize can succeed — which brings doneCount to 4, not 2.
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const rows = await listCities()
    expect(rows.filter((r) => r.key === KEY)).toHaveLength(1)
    expect(row(rows, KEY)).toMatchObject({ status: 'draft', hasDraft: true, doneCount: 6 })
  })

  it('shows a published city as LIVE with no sidecar left', async () => {
    await freshDraft(KEY)
    await runAllStages(KEY)
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })
    expect(await publishLogic(KEY)).toEqual({ ok: true })

    expect(row(await listCities(), KEY)).toMatchObject({ status: 'live', hasDraft: false })
  })

  it('is sorted by city name', async () => {
    const rows = await listCities()
    const names = rows.map((r) => r.city)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })
})

describe('ops survive publish', () => {
  const KEY = 'ztest-opsville'

  /*
   * Publishing refuses a city that duplicates a LIVE one, and every
   * STUB_MODEL city in this file generates byte-identical copy — so the
   * fixtures published by earlier describes have to be retired before this
   * one can publish at all. afterAll wipes all of KEYS and restores both
   * indexes, so retiring them here costs nothing.
   */
  async function retireSiblings(): Promise<void> {
    for (const other of KEYS) if (other !== KEY) await wipe(other)
  }

  it('carries the operator facts onto the published document', async () => {
    /*
     * publishCity deletes the draft sidecar, and the sidecar was the only
     * place ops lived. Without this, every operator fact a market has is
     * destroyed by the act of publishing it — and they are the one input
     * that cannot be researched or regenerated.
     */
    await wipe(KEY)
    const created = await createDraftFromFields({
      city: CITY_NAMES[KEY],
      state: 'mn',
      phone: '(612) 555-0142',
      // A real one: validateCityContent refuses the "— address pending"
      // placeholder on a LIVE city, and this test publishes.
      address: '1 Fixture Way',
      servingSince: '2024-03',
      zips: '55401, 55402',
    })
    expect(created.ok).toBe(true)

    // Reviews arrive through the settings screen, which is the only place
    // that collects them — and the only place they COULD come from, since a
    // market has none until it has cleaned a house.
    expect(
      await updateOpsLogic(KEY, {
        servingSince: '2024-03',
        zips: '55401, 55402',
        reviews: 'Spotless, every time. | Dan | Edina',
      }),
    ).toEqual({ ok: true })

    /*
     * Deliberately NOT crewLead or homesCleaned. Those two are ENFORCED by
     * checkQuality (content-strategy D), and the stub client returns canned
     * copy that ignores every prompt — so a stub city supplied with either
     * would be refused at publish for not using it, which is the validator
     * working, not a bug. The refusal has its own test in tests/drafts.ts;
     * this one is about ops surviving the sidecar's deletion, and any field
     * proves that equally.
     */
    await runAllStages(KEY)
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const finalized = validateCityContent(JSON.parse(await readFile(cityPath(KEY), 'utf-8')))
    expect(opsOf(finalized.ops)).toEqual({
      servingSince: '2024-03',
      zips: ['55401', '55402'],
      reviews: [{ quote: 'Spotless, every time.', firstName: 'Dan', area: 'Edina' }],
    })
    // the stub's one verbatim prose link survives finalize; its made-up second one was dropped
    expect(finalized.links).toEqual({
      'suburb.house-cleaning-north-stubville.intro': [
        { anchor: 'more particular about their yards than their floors', href: '/services/standard-cleaning' },
      ],
    })

    await retireSiblings()
    expect(await publishLogic(KEY)).toEqual({ ok: true })
    const published = await getCity(KEY)
    expect(published.status).toBe('live')
    expect(published.ops?.servingSince).toBe('2024-03')
    // and the sidecar really is gone, which is what made this necessary
    await expect(loadDraft(KEY)).rejects.toThrow()

    await wipe(KEY)
  })

  it('omits ops from the document entirely when the market has none', async () => {
    await wipe(KEY)
    expect((await freshDraft(KEY)).ok).toBe(true)
    await runAllStages(KEY)
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    const doc = JSON.parse(await readFile(cityPath(KEY), 'utf-8')) as Record<string, unknown>
    expect(opsOf(doc.ops as { recruiting?: unknown } | undefined)).toBeUndefined()
    await wipe(KEY)
  })
})

describe('editing the ops block after creation', () => {
  const KEY = 'ztest-opsville'

  const FILLED = {
    zips: '55401, 55402',
    servingSince: '2024-03',
    crewLead: 'Maria',
    crewSize: '4',
    homesCleaned: '340',
    reviews: '"They got the grout white again." | Dan | Edina | 2025-06',
  }

  const EXPECTED = {
    zips: ['55401', '55402'],
    servingSince: '2024-03',
    crewLead: 'Maria',
    crewSize: 4,
    homesCleaned: 340,
    reviews: [
      { quote: 'They got the grout white again.', firstName: 'Dan', area: 'Edina', date: '2025-06' },
    ],
  }

  /** Draft sidecar only — a city part-way through the pipeline. */
  async function draftOnly(): Promise<void> {
    await wipe(KEY)
    expect((await freshDraft(KEY)).ok).toBe(true)
  }

  /** Published, sidecar deleted — the state every live city is in. */
  async function liveOnly(): Promise<void> {
    await draftOnly()
    await runAllStages(KEY)
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })
    for (const other of KEYS) if (other !== KEY) await wipe(other)
    expect(await publishLogic(KEY)).toEqual({ ok: true })
    await expect(loadDraft(KEY)).rejects.toThrow()
  }

  it('writes the facts onto a draft that has not been published yet', async () => {
    await draftOnly()
    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual(EXPECTED)
    await wipe(KEY)
  })

  it('writes the facts onto a LIVE city, which has no sidecar left', async () => {
    // This is the case the create-time-only form could not reach at all:
    // hire a crew lead after launch and there was nowhere to record it.
    await liveOnly()
    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })
    expect(opsOf((await getCity(KEY)).ops)).toEqual(EXPECTED)
    await wipe(KEY)
  })

  it('updates BOTH copies when a city is finalized but not yet published', async () => {
    // Same two-places-at-once problem updateSuburbsLogic documents: an edit
    // that touched only one would be silently reverted by the other.
    await draftOnly()
    await runAllStages(KEY)
    expect(await runStageLogic(KEY, 'suburb')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'service')).toEqual({ ok: true })
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })

    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual(EXPECTED)
    expect(opsOf((await getCity(KEY)).ops)).toEqual(EXPECTED)
    await wipe(KEY)
  })

  it('removes ops entirely when every field is cleared, rather than storing {}', async () => {
    await draftOnly()
    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })
    expect(await updateOpsLogic(KEY, {})).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toBeUndefined()
    await wipe(KEY)
  })

  /*
   * The one ops field the form does not send. Photos are file paths under
   * public/images, placed by whoever commits the files, so an operator saving
   * the form must not silently wipe them — and clearing every text field must
   * not remove the block that holds them either.
   */
  it('keeps the market photos across an ops save, which never sends them', async () => {
    await draftOnly()
    const photos = [{ path: '/images/opsville-1.jpg', alt: 'Kitchen before and after' }]

    const { saveDraft } = await import('@/server/content/drafts')
    const draft = await loadDraft(KEY)
    draft.facts = { ...draft.facts, ops: { ...(draft.facts.ops ?? {}), photos } }
    await saveDraft(KEY, draft)

    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual({ ...EXPECTED, photos })

    // and they outlive a save that clears every field the form does send
    expect(await updateOpsLogic(KEY, {})).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual({ photos })
    await wipe(KEY)
  })

  it('rejects a malformed review line and leaves the stored facts untouched', async () => {
    await draftOnly()
    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })

    const bad = await updateOpsLogic(KEY, { ...FILLED, reviews: 'Spotless. | Dan' })
    expect(bad.ok).toBe(false)
    if (bad.ok) return
    expect(bad.error).toContain('line 1')
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual(EXPECTED)
    await wipe(KEY)
  })

  it('fails loudly for a city that does not exist, instead of reporting success', async () => {
    await wipe(KEY)
    const r = await updateOpsLogic(KEY, FILLED)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toContain(KEY)
  })

  it('reads the stored facts back as the exact text the form should show', async () => {
    await draftOnly()
    expect(await updateOpsLogic(KEY, FILLED)).toEqual({ ok: true })

    const read = await readOpsLogic(KEY)
    expect(read.ok).toBe(true)
    if (!read.ok) return
    // Round-trips: what comes out, put back in, stores the same facts.
    expect(await updateOpsLogic(KEY, read.fields)).toEqual({ ok: true })
    expect(opsOf((await loadDraft(KEY)).facts.ops)).toEqual(EXPECTED)

    expect(read.fields.crewLead).toBe('Maria')
    expect(read.fields.zips).toBe('55401, 55402')
    expect(read.fields.reviews).toBe('They got the grout white again. | Dan | Edina | 2025-06')
    await wipe(KEY)
  })

  it('reads a live city with no ops as empty fields rather than failing', async () => {
    await liveOnly()
    expect(await readOpsLogic(KEY)).toEqual({ ok: true, fields: {} })
    await wipe(KEY)
  })
})

describe('updateContactLogic', () => {
  const KEY = 'ztest-opsville'

  async function draftOnly(): Promise<void> {
    await wipe(KEY)
    expect((await freshDraft(KEY)).ok).toBe(true)
  }

  async function finalized(): Promise<void> {
    await draftOnly()
    await runAllStages(KEY)
    await runItemsAsTheClientDoes(KEY, 'suburb')
    await runItemsAsTheClientDoes(KEY, 'service')
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })
  }

  async function live(): Promise<void> {
    await finalized()
    for (const other of KEYS) if (other !== KEY) await wipe(other)
    expect(await publishLogic(KEY)).toEqual({ ok: true })
  }

  it('derives every phone format from what the operator typed, on the draft', async () => {
    await draftOnly()
    expect(await updateContactLogic(KEY, { phone: '+1 (651) 555-0199', address: '9 New Street' })).toEqual({ ok: true })
    const { facts } = await loadDraft(KEY)
    expect(facts.phone).toBe('651-555-0199')
    expect(facts.phoneDisplay).toBe('(651) 555-0199')
    expect(facts.phoneHref).toBe('tel:6515550199')
    expect(facts.address).toBe('9 New Street')
    await wipe(KEY)
  })

  it('updates the document too when the city is finalized, so the next finalize cannot revert it', async () => {
    await finalized()
    expect(await updateContactLogic(KEY, { phone: '651-555-0199', address: '9 New Street' })).toEqual({ ok: true })
    const doc = await getCity(KEY)
    expect(doc.phoneDisplay).toBe('(651) 555-0199')
    expect(doc.address).toBe('9 New Street')
    expect(doc.contactAddress).toBe('9 New Street')
    expect((await loadDraft(KEY)).facts.address).toBe('9 New Street')
    await wipe(KEY)
  })

  it('lets a city created without an address get one, and then publish', async () => {
    await wipe(KEY)
    expect((await createDraftFromFields({ city: CITY_NAMES[KEY], state: 'mn', phone: '(612) 555-0142' })).ok).toBe(true)
    await runAllStages(KEY)
    await runItemsAsTheClientDoes(KEY, 'suburb')
    await runItemsAsTheClientDoes(KEY, 'service')
    expect(await finalizeLogic(KEY)).toEqual({ ok: true })
    for (const other of KEYS) if (other !== KEY) await wipe(other)
    expect((await publishLogic(KEY)).ok).toBe(false)

    expect(await updateContactLogic(KEY, { phone: '(612) 555-0142', address: '9 New Street' })).toEqual({ ok: true })
    expect(await publishLogic(KEY)).toEqual({ ok: true })
    expect((await getCity(KEY)).address).toBe('9 New Street')
    await wipe(KEY)
  }, 15000)

  it('refuses to blank the address of a live city and changes nothing', async () => {
    await live()
    const r = await updateContactLogic(KEY, { phone: '(651) 555-0199', address: '  ' })
    expect(r.ok).toBe(false)
    const doc = await getCity(KEY)
    expect(doc.address).toBe('1 Fixture Way')
    expect(doc.phoneDisplay).toBe('(612) 555-0142')
    await wipe(KEY)
  })

  it('refuses a phone number that is not ten digits and changes nothing', async () => {
    await draftOnly()
    const r = await updateContactLogic(KEY, { phone: '555-0199', address: '9 New Street' })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toMatch(/10 digits/)
    expect((await loadDraft(KEY)).facts.address).toBe('1 Fixture Way')
    await wipe(KEY)
  })

  it('keeps a hand-set contact-page address when the address itself did not change', async () => {
    // Minneapolis prints a different address variant on its contact page; re-saving the phone must not flatten it
    await live()
    const raw = JSON.parse(await readFile(cityPath(KEY), 'utf-8'))
    raw.contactAddress = '1 Fixture Way, Suite 2'
    await writeFile(cityPath(KEY), JSON.stringify(raw, null, 2), 'utf-8')
    revalidateCity(KEY)

    expect(await updateContactLogic(KEY, { phone: '(651) 555-0199', address: '1 Fixture Way' })).toEqual({ ok: true })
    const doc = await getCity(KEY)
    expect(doc.phoneDisplay).toBe('(651) 555-0199')
    expect(doc.contactAddress).toBe('1 Fixture Way, Suite 2')
    await wipe(KEY)
  })

  it('reads phone and address back for the form, the placeholder as blank', async () => {
    await wipe(KEY)
    expect((await createDraftFromFields({ city: CITY_NAMES[KEY], state: 'mn', phone: '(612) 555-0142' })).ok).toBe(true)
    const read = await readMarketLogic(KEY)
    expect(read.ok).toBe(true)
    if (!read.ok) return
    expect(read.phone).toBe('(612) 555-0142')
    expect(read.address).toBe('')
    await wipe(KEY)
  })
})

describe('facts the check could not confirm are left out, not asked about', () => {
  const KEY = 'ztest-editville'

  // research + fact check on the stub (all confirmed), then one subdivision turned unconfirmed by hand
  async function withOneUnconfirmed(text = 'Mock Hollow Terrace'): Promise<string> {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'verify')).toEqual({ ok: true })
    const { saveDraft } = await import('@/server/content/drafts')
    const { researchFromClaims } = await import('@/server/pipeline/claims')
    const draft = await loadDraft(KEY)
    const claim = draft.claims!.find((c) => c.text === text)!
    claim.status = 'unconfirmed'
    claim.reason = 'the source does not mention it'
    draft.research = researchFromClaims(draft.researchFull!, draft.claims!)
    await saveDraft(KEY, draft)
    return claim.id
  }

  const AREA = 'cleaning-services-mock-hollow'
  const subdivisionsOf = async (slug: string) =>
    (await loadDraft(KEY)).research!.suburbs.find((s) => s.slug === slug)?.subdivisions ?? []

  it('writes the pages without waiting, and without the left-out fact', async () => {
    await withOneUnconfirmed()
    expect(await runStageLogic(KEY, 'front')).toEqual({ ok: true })
    expect(await subdivisionsOf(AREA)).not.toContain('Mock Hollow Terrace')
    await wipe(KEY)
  })

  it('lists the left-out facts with their area, reason and source links, and whether each can be put back', async () => {
    const id = await withOneUnconfirmed()
    const r = await listLeftOutLogic(KEY)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.claims).toHaveLength(1)
    expect(r.claims[0]).toMatchObject({ id, areaName: 'Mock Hollow', reason: 'the source does not mention it', canPutBack: true })
    expect(r.claims[0].sourceLinks[0].url).toBe('https://stubville.example/guide')
    await wipe(KEY)
  })

  it('Put back returns the fact to the research the writers see', async () => {
    const id = await withOneUnconfirmed()
    expect(await putBackClaimLogic(KEY, id)).toEqual({ ok: true })
    expect((await loadDraft(KEY)).claims!.find((c) => c.id === id)?.status).toBe('kept')
    expect(await subdivisionsOf(AREA)).toContain('Mock Hollow Terrace')
    const r = await listLeftOutLogic(KEY)
    expect(r.ok && r.claims).toEqual([])
    await wipe(KEY)
  })

  it('refuses to put back a fact whose page is already written, and says why', async () => {
    const id = await withOneUnconfirmed()
    const { saveDraft } = await import('@/server/content/drafts')
    const draft = await loadDraft(KEY)
    draft.sections = { ...draft.sections, [`suburb.${AREA}.intro`]: 'Already written.' }
    await saveDraft(KEY, draft)
    const listed = await listLeftOutLogic(KEY)
    expect(listed.ok && listed.claims[0].canPutBack).toBe(false)
    const r = await putBackClaimLogic(KEY, id)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toMatch(/already written/)
    expect((await loadDraft(KEY)).claims!.find((c) => c.id === id)?.status).toBe('unconfirmed')
    await wipe(KEY)
  })

  it('offers no put back once the build has finished and the site exists', async () => {
    const id = await withOneUnconfirmed()
    const { writeEntry } = await import('@/server/content/entries')
    await writeEntry('city', KEY, { city: 'Ztest Editville', status: 'draft' })
    const listed = await listLeftOutLogic(KEY)
    expect(listed.ok && listed.claims[0].canPutBack).toBe(false)
    expect((await putBackClaimLogic(KEY, id)).ok).toBe(false)
    await wipe(KEY)
  })

  it('refuses a city-wide fact once the front page is written', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'verify')).toEqual({ ok: true })
    const { saveDraft } = await import('@/server/content/drafts')
    const draft = await loadDraft(KEY)
    const city = draft.claims!.find((c) => c.area === null)!
    city.status = 'unconfirmed'
    draft.done = [...(draft.done ?? []), 'front']
    await saveDraft(KEY, draft)
    expect((await putBackClaimLogic(KEY, city.id)).ok).toBe(false)
    await wipe(KEY)
  })

  it('refuses a fact that is not left out, and an unknown fact', async () => {
    const id = await withOneUnconfirmed()
    expect(await putBackClaimLogic(KEY, id)).toEqual({ ok: true })
    expect((await putBackClaimLogic(KEY, id)).ok).toBe(false)
    expect((await putBackClaimLogic(KEY, 'no:such:claim')).ok).toBe(false)
    await wipe(KEY)
  })
})

describe('the suburbs editor and research claims', () => {
  const KEY = 'ztest-editville'

  it('drops the claims of an area the editor removes, so nothing orphaned holds up publishing', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    const { saveDraft } = await import('@/server/content/drafts')
    const draft = await loadDraft(KEY)
    // an undecided fact in Mock Hollow, then Mock Hollow removed in the editor
    draft.claims!.find((c) => c.text === 'Mock Hollow Terrace')!.status = 'unconfirmed'
    await saveDraft(KEY, draft)
    const rows = draft.research!.suburbs.filter((s) => s.slug !== 'cleaning-services-mock-hollow').map((s) => ({ name: s.name, slug: s.slug }))
    expect(await updateSuburbsLogic(KEY, rows)).toEqual({ ok: true })

    const after = await loadDraft(KEY)
    expect(after.claims!.some((c) => c.area === 'cleaning-services-mock-hollow')).toBe(false)
    expect(after.researchFull!.suburbs.map((s) => s.slug)).not.toContain('cleaning-services-mock-hollow')
    const r = await listLeftOutLogic(KEY)
    expect(r.ok && r.claims).toEqual([])
    await wipe(KEY)
  })
})

describe('final review fixes', () => {
  const KEY = 'ztest-editville'

  it('will not write a page while a fact is still unchecked', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    const r = await runStageLogic(KEY, 'front')
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.error).toMatch(/not been checked yet/)
    await wipe(KEY)
  })

  it('keeps the claims of areas the editor never showed when the editor saves', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    expect(await runStageLogic(KEY, 'verify')).toEqual({ ok: true })
    // Fixture Heights is cut by the uniqueness gate, so the editor never lists it
    const draft = await loadDraft(KEY)
    expect(draft.research!.suburbs.map((s) => s.slug)).not.toContain('fixture-heights-cleaning-services')
    const rows = draft.research!.suburbs.map((s) => ({ name: s.name, slug: s.slug }))
    expect(await updateSuburbsLogic(KEY, rows)).toEqual({ ok: true })
    const after = await loadDraft(KEY)
    expect(after.claims!.some((c) => c.area === 'fixture-heights-cleaning-services')).toBe(true)
    expect(after.researchFull!.suburbs.map((s) => s.slug)).toContain('fixture-heights-cleaning-services')
    await wipe(KEY)
  })

  it('refuses to regenerate the fact check, which would check every area in one request', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    const r = await regenerateLogic(KEY, 'verify')
    expect(r.ok).toBe(false)
    await wipe(KEY)
  })
})

describe('cost and area progress for the console', () => {
  const KEY = 'ztest-editville'

  it('records usage on the draft after each stage request, and reports it with the area states', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await runStageLogic(KEY, 'research')).toEqual({ ok: true })
    expect((await loadDraft(KEY)).usage).toBeDefined()
    expect(await runStageLogic(KEY, 'verify')).toEqual({ ok: true })

    const before = await getProgressLogic(KEY)
    expect(before.ok).toBe(true)
    if (!before.ok) return
    expect(before.costUsd).toBe(0) // the stub spends nothing, but the draft has a record
    expect(before.areas.map((a) => a.written)).toEqual([false, false])

    const first = before.areas[0].slug
    expect(await runStageLogic(KEY, 'suburb', first)).toEqual({ ok: true })
    const after = await getProgressLogic(KEY)
    expect(after.ok && after.areas.find((a) => a.slug === first)?.written).toBe(true)
    await wipe(KEY)
  })

  it('lists every city with its stage and next step', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    const rows = await listSiteSummaries()
    const mine = rows.find((r) => r.key === KEY)!
    expect(mine).toMatchObject({ stage: 'generating', next: { label: 'Watch progress' }, costUsd: null })
    const mpls = rows.find((r) => r.key === 'minneapolis')!
    expect(mpls).toMatchObject({ stage: 'live', next: { label: 'Settings' } })
    await wipe(KEY)
  })
})

describe('cityKeyStatusLogic', () => {
  const KEY = 'ztest-editville'

  it('says a new city name is free and what its address will be', async () => {
    await wipe(KEY)
    expect(await cityKeyStatusLogic('Ztest Editville')).toEqual({ key: KEY, free: true })
  })

  it('says when a draft or a published city already uses the name', async () => {
    expect((await freshDraft(KEY)).ok).toBe(true)
    expect(await cityKeyStatusLogic('Ztest Editville')).toMatchObject({ free: false, reason: expect.stringMatching(/draft/) })
    await wipe(KEY)
    expect(await cityKeyStatusLogic('Minneapolis')).toMatchObject({ key: 'minneapolis', free: false, reason: expect.stringMatching(/published/) })
  })

  it('refuses a name with no letters or numbers', async () => {
    expect(await cityKeyStatusLogic('!!!')).toMatchObject({ key: '', free: false })
  })
})

describe('recordUsage', () => {
  it('never turns a stage result into a thrown error, even when recording fails', async () => {
    const broken = { get usage(): never { throw new Error('disk full') } } as unknown as Parameters<typeof recordUsage>[1]
    expect((await freshDraft('ztest-editville')).ok).toBe(true)
    await expect(recordUsage('ztest-editville', broken)).resolves.toBeUndefined()
    await wipe('ztest-editville')
  })
})
