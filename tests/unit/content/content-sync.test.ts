import { describe, expect, it } from 'vitest'
import {
  canonicalEqual,
  classifyCity,
  compareCities,
  differingFields,
  formatDriftReport,
  parseArgs,
  planSync,
} from '../../../scripts/ops/content-sync-lib.mjs'

const live = {
  city: 'Austin',
  status: 'live',
  phone: '512-555-0100',
  guide: { h1: 'Austin tips' },
  areaSeo: { downtown: { title: 'Downtown' } },
}

describe('canonical compare', () => {
  it('treats key order and nested key order as the same document', () => {
    const shuffled = {
      areaSeo: { downtown: { title: 'Downtown' } },
      guide: { h1: 'Austin tips' },
      phone: '512-555-0100',
      status: 'live',
      city: 'Austin',
    }
    expect(canonicalEqual(live, shuffled)).toBe(true)
    expect(differingFields(live, shuffled)).toEqual([])
  })

  it('reports the top-level fields whose values actually differ', () => {
    const neon = { ...live, phone: '512-555-0199', guide: { h1: 'Other' } }
    expect(differingFields(live, neon)).toEqual(['guide', 'phone'])
  })
})

describe('status and lifecycle categories', () => {
  it('separates a live/draft mismatch from content field diffs', () => {
    const fileDoc = { ...live, status: 'draft', phone: '346-644-6564' }
    const result = classifyCity({
      key: 'orlando',
      fileDoc,
      neonRow: { data: live, deleted: false },
    })
    expect(result.lifecycle).toEqual([
      { key: 'orlando', kind: 'status-mismatch', detail: 'file draft vs Neon live' },
    ])
    expect(result.fields).toEqual(['phone'])
  })

  it('reports a deleted Neon row without treating the leftover file as content drift', () => {
    const result = classifyCity({
      key: 'houston',
      fileDoc: { ...live, city: 'Houston', status: 'draft' },
      neonRow: { data: null, deleted: true },
    })
    expect(result.fields).toEqual([])
    expect(result.lifecycle[0]).toMatchObject({ key: 'houston', kind: 'deleted-in-neon' })
  })

  it('reports cities that exist on only one side', () => {
    const missingNeon = classifyCity({
      key: 'newcity',
      fileDoc: live,
      neonRow: null,
    })
    const missingRepo = classifyCity({
      key: 'ghost',
      fileDoc: null,
      neonRow: { data: live, deleted: false },
    })
    expect(missingNeon.lifecycle[0].kind).toBe('missing-in-neon')
    expect(missingRepo.lifecycle[0].kind).toBe('missing-in-repo')
  })

  it('prints content and lifecycle in separate sections', () => {
    const report = compareCities(
      new Map([
        ['orlando', { ...live, status: 'draft', phone: 'x' }],
        ['houston', { ...live, city: 'Houston', status: 'draft' }],
      ]),
      new Map([
        ['orlando', { data: live, deleted: false }],
        ['houston', { data: null, deleted: true }],
      ]),
    )
    const text = formatDriftReport(report, 2)
    expect(text).toContain('content drift (1):')
    expect(text).toContain('  orlando: phone')
    expect(text).toContain('lifecycle (2):')
    expect(text).toContain('orlando: status-mismatch')
    expect(text).toContain('houston: deleted-in-neon')
  })
})

describe('sync safety guards', () => {
  const repo = new Map<string, Record<string, unknown>>([
    ['minneapolis', { city: 'Minneapolis', status: 'live', phone: '612' }],
    ['orlando', { city: 'Orlando', status: 'draft', phone: '346', guide: { h1: 'repo' } }],
    ['houston', { city: 'Houston', status: 'draft', phone: '786' }],
    ['austin', { city: 'Austin', status: 'live', phone: '512', guide: { h1: 'new' }, areaSeo: { a: 1 } }],
  ])
  const neon = new Map([
    ['minneapolis', { data: { city: 'Minneapolis', status: 'live', phone: '612-old' }, deleted: false }],
    ['orlando', { data: { city: 'Orlando', status: 'live', phone: '786', guide: { h1: 'neon' } }, deleted: false }],
    ['houston', { data: null, deleted: true }],
    ['austin', { data: { city: 'Austin', status: 'live', phone: '512', guide: { h1: 'old' }, areaSeo: { a: 0 } }, deleted: false }],
  ])

  it('refuses to overwrite Minneapolis, demote live Orlando, or resurrect Houston', () => {
    const plan = planSync(repo, neon, parseArgs(['--sync', '--all-cities']))
    expect(plan.writes.map((item) => item.key)).toEqual(['austin'])
    expect(plan.skipped).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: 'minneapolis' }),
        expect.objectContaining({ key: 'orlando', reason: expect.stringMatching(/demote/) }),
        expect.objectContaining({ key: 'houston', reason: expect.stringMatching(/deleted/) }),
      ]),
    )
  })

  it('patches only the named fields and leaves live status alone', () => {
    const plan = planSync(repo, neon, parseArgs(['--sync', '--cities', 'orlando', '--fields', 'guide']))
    expect(plan.writes).toHaveLength(1)
    expect(plan.writes[0].data).toMatchObject({ status: 'live', phone: '786', guide: { h1: 'repo' } })
  })

  it('requires --cities or --all-cities before a write', () => {
    const plan = planSync(repo, neon, parseArgs(['--sync', '--write']))
    expect(plan.writes).toEqual([])
    expect(plan.skipped[0].reason).toMatch(/--cities/)
  })

  it('allows a protected or dangerous write only with the matching opt-in', () => {
    const minneapolis = planSync(repo, neon, parseArgs(['--sync', '--cities', 'minneapolis', '--allow-minneapolis']))
    expect(minneapolis.writes.map((item) => item.key)).toEqual(['minneapolis'])

    const demote = planSync(repo, neon, parseArgs(['--sync', '--cities', 'orlando', '--allow-demote']))
    expect(demote.writes[0].data.status).toBe('draft')

    const resurrect = planSync(repo, neon, parseArgs(['--sync', '--cities', 'houston', '--allow-resurrect']))
    expect(resurrect.writes[0]).toMatchObject({ key: 'houston', resurrect: true })
  })
})
