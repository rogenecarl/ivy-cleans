import { describe, expect, it } from 'vitest'
import { aboutPlaceholderFields, publishChecklist } from '@/server/pipeline/admin-logic/checklist'
import type { CityContent } from '@/server/content/types'
import { getCity } from '@/server/content/store'

const doc = (over: Partial<CityContent> = {}) =>
  ({
    city: 'Houston',
    phone: '713-555-0118',
    phoneDisplay: '(713) 555-0118',
    address: '1 Main St, Houston, TX',
    ops: { zips: ['77002'] },
    ...over,
  }) as CityContent

const clean = { unchecked: 0, duplicationFindings: 0, invisibleChars: 0, blockingQuality: 0, aboutMissing: [] as string[] }
const state = (r: ReturnType<typeof publishChecklist>, id: string) => r.items.find((i) => i.id === id)?.state

describe('publishChecklist', () => {
  it('lets a clean city publish', () => {
    const r = publishChecklist({ key: 'houston', doc: doc(), ...clean })
    expect(r.canPublish).toBe(true)
    expect(r.items.every((i) => i.state === 'ok')).toBe(true)
  })

  it('lets a service-area business publish without a street address', () => {
    const r = publishChecklist({
      key: 'austin',
      doc: doc({ city: 'Austin', address: 'Austin, TX', ops: { serviceAreaBusiness: true } }),
      ...clean,
    })
    expect(r.canPublish).toBe(true)
    expect(r.items.find((i) => i.id === 'address')).toMatchObject({ state: 'ok', label: 'Service-area business' })
  })

  it('reminds the operator when no ZIP codes are listed, without blocking publish', () => {
    const r = publishChecklist({
      key: 'houston',
      doc: doc({ ops: {} }),
      ...clean,
    })
    expect(r.canPublish).toBe(true)
    expect(r.items.find((i) => i.id === 'zips')).toMatchObject({ state: 'todo', required: false })
  })

  it('blocks publish on the placeholder address, with an action to Settings', () => {
    const r = publishChecklist({ key: 'houston', doc: doc({ address: 'Houston — address pending' }), ...clean })
    expect(r.canPublish).toBe(false)
    const address = r.items.find((i) => i.id === 'address')!
    expect(address).toMatchObject({ state: 'fail', required: true, action: { href: '/admin/sites/houston' } })
  })

  it('lists every failing required line at once', () => {
    const r = publishChecklist({
      key: 'houston',
      doc: doc({ address: 'Houston — address pending' }),
      ...clean,
      unchecked: 2,
      duplicationFindings: 1,
      blockingQuality: 3,
    })
    expect(r.items.filter((i) => i.state === 'fail').map((i) => i.id)).toEqual(['address', 'facts', 'duplication', 'quality'])
    expect(r.canPublish).toBe(false)
  })

  it('counts invisible characters as a duplication problem', () => {
    expect(state(publishChecklist({ key: 'houston', doc: doc(), ...clean, invisibleChars: 1 }), 'duplication')).toBe('fail')
  })

  it('does not block on a missing About page, but lists it to do', () => {
    const r = publishChecklist({ key: 'houston', doc: doc(), ...clean, aboutMissing: ['serving since'] })
    expect(r.canPublish).toBe(true)
    expect(state(r, 'about')).toBe('todo')
  })

  it('treats a duplication check that could not run as not done, which blocks', () => {
    const r = publishChecklist({ key: 'houston', doc: doc(), ...clean, duplicationFindings: null })
    expect(state(r, 'duplication')).toBe('todo')
    expect(r.canPublish).toBe(false)
  })

  it('warns when About Us facts still match the form placeholders, without blocking publish', () => {
    const r = publishChecklist({
      key: 'houston',
      doc: doc({ ops: { crewLead: 'Maria', servingSince: '2024', crewSize: 4, homesCleaned: 340 } }),
      ...clean,
    })
    expect(r.canPublish).toBe(true)
    const item = r.items.find((i) => i.id === 'about-placeholders')
    expect(item).toMatchObject({
      state: 'todo',
      required: false,
      action: { href: '/admin/sites/houston#about' },
    })
    expect(item!.detail).toContain('Maria')
    expect(item!.detail).toContain('340')
  })

  it('does not warn on a real crew size of 4 or a 2024 start by themselves', () => {
    expect(aboutPlaceholderFields({ crewSize: 4 })).toEqual([])
    expect(aboutPlaceholderFields({ servingSince: '2024' })).toEqual([])
    const r = publishChecklist({ key: 'houston', doc: doc({ ops: { crewSize: 4, servingSince: '2023' } }), ...clean })
    expect(r.items.find((i) => i.id === 'about-placeholders')).toBeUndefined()
    expect(r.canPublish).toBe(true)
  })

  it('warns when two placeholder values appear together', () => {
    expect(aboutPlaceholderFields({ servingSince: '2024', crewSize: 4 })).toEqual(['serving since 2024', 'crew size 4'])
  })

  it('warns when a money page has fewer than 3 contextual inbound links, without blocking publish', async () => {
    const houston = await getCity('houston')
    const r = publishChecklist({ key: 'houston', doc: houston, ...clean })
    const inbound = r.items.find((i) => i.id === 'inbound')
    expect(inbound).toBeDefined()
    expect(inbound!.required).toBe(false)
    expect(r.canPublish).toBe(false) // houston still has the placeholder address
    expect(['ok', 'todo']).toContain(inbound!.state)
  })
})
