// src/server/recruiting/schema.ts
// The two recruiting forms: fields in render order, the browser's limits and the server's checks from one table.
// Never collected here: SSN, date of birth, bank details, ID documents (onboarding happens later, elsewhere).
import { z } from 'zod'
import type { ApplicationKind } from './types'

export const APPLICATION_HONEYPOT = 'website_url'

export type ApplicationFieldRule =
  | { kind: 'text'; max: number }
  | { kind: 'email' }
  | { kind: 'zip' }
  | { kind: 'count'; min: number; max: number }
  | { kind: 'choice'; options: readonly string[] }

export type ApplicationField = {
  name: string
  label: string
  required: boolean
  rule: ApplicationFieldRule
  placeholder?: string
  autoComplete?: string
}

const YES_NO = ['Yes', 'No'] as const

export const PROVIDER_FIELDS: readonly ApplicationField[] = [
  { name: 'name', label: 'Full name', required: true, rule: { kind: 'text', max: 200 }, autoComplete: 'name' },
  { name: 'phone', label: 'Mobile number', required: true, rule: { kind: 'text', max: 50 }, autoComplete: 'tel' },
  { name: 'email', label: 'Email', required: true, rule: { kind: 'email' }, autoComplete: 'email' },
  { name: 'zip', label: 'Home ZIP code', required: true, rule: { kind: 'zip' }, autoComplete: 'postal-code' },
  {
    name: 'days',
    label: 'Days you are generally available',
    required: true,
    rule: { kind: 'choice', options: ['Weekdays', 'Weekends', 'Weekdays and weekends', 'It varies week to week'] },
  },
  {
    name: 'experience',
    label: 'House cleaning experience',
    required: true,
    rule: { kind: 'choice', options: ['Less than 1 year', '1 to 2 years', '3 to 5 years', 'More than 5 years'] },
  },
  { name: 'ownSupplies', label: 'Do you have your own cleaning supplies?', required: true, rule: { kind: 'choice', options: YES_NO } },
  { name: 'ownTransport', label: 'Do you have your own transportation?', required: true, rule: { kind: 'choice', options: YES_NO } },
]

export const PARTNER_FIELDS: readonly ApplicationField[] = [
  { name: 'business', label: 'Business name', required: true, rule: { kind: 'text', max: 200 }, autoComplete: 'organization' },
  { name: 'name', label: 'Contact name', required: true, rule: { kind: 'text', max: 200 }, autoComplete: 'name' },
  { name: 'phone', label: 'Phone', required: true, rule: { kind: 'text', max: 50 }, autoComplete: 'tel' },
  { name: 'email', label: 'Email', required: true, rule: { kind: 'email' }, autoComplete: 'email' },
  {
    name: 'entity',
    label: 'Business type',
    required: true,
    rule: { kind: 'choice', options: ['LLC', 'Corporation', 'Sole proprietor', 'Partnership', 'Other'] },
  },
  {
    name: 'serviceArea',
    label: 'Areas or ZIP codes you cover',
    required: true,
    rule: { kind: 'text', max: 300 },
    placeholder: 'e.g. Edina, Bloomington, 55435',
  },
  { name: 'crewSize', label: 'Crew size', required: true, rule: { kind: 'count', min: 1, max: 200 } },
  { name: 'cleansPerWeek', label: 'Cleans per week you can take on', required: true, rule: { kind: 'count', min: 1, max: 1000 } },
  { name: 'years', label: 'Years in business', required: true, rule: { kind: 'count', min: 0, max: 100 } },
  {
    name: 'insured',
    label: 'Do you carry general liability insurance?',
    required: true,
    rule: { kind: 'choice', options: ['Yes, and I can send proof', 'Not yet'] },
  },
  { name: 'message', label: 'Anything else we should know?', required: false, rule: { kind: 'text', max: 1000 } },
]

export function applicationFields(kind: ApplicationKind): readonly ApplicationField[] {
  return kind === 'provider' ? PROVIDER_FIELDS : PARTNER_FIELDS
}

export type FieldLimits = { maxLength?: number; min?: number; max?: number; pattern?: string; inputMode?: 'numeric' | 'email' | 'tel' }

/** The HTML attributes that hold a field to its rule in the browser. */
export function fieldLimits(field: ApplicationField): FieldLimits {
  switch (field.rule.kind) {
    case 'text':
      return field.name === 'phone' ? { maxLength: field.rule.max, inputMode: 'tel' } : { maxLength: field.rule.max }
    case 'email':
      return { maxLength: 320, inputMode: 'email' }
    case 'zip':
      return { maxLength: 5, pattern: '[0-9]{5}', inputMode: 'numeric' }
    case 'count':
      return { min: field.rule.min, max: field.rule.max, inputMode: 'numeric' }
    case 'choice':
      return {}
  }
}

// three-digit ZIP prefixes by state, for the states that have a site; a state not listed is not prefix-checked
const ZIP_PREFIXES: Record<string, readonly [number, number][]> = {
  MN: [[550, 567]],
  FL: [[320, 349]],
  TX: [[750, 799], [885, 885]],
}

/** False only when the state has a prefix table and the ZIP falls outside it (spec: border metros). */
export function zipInState(zip: string, state: string): boolean {
  const ranges = ZIP_PREFIXES[state.toUpperCase()]
  if (!ranges) return true
  const prefix = Number(zip.slice(0, 3))
  return ranges.some(([lo, hi]) => prefix >= lo && prefix <= hi)
}

function fieldSchema(rule: ApplicationFieldRule): z.ZodType<string> {
  switch (rule.kind) {
    case 'text':
      return z.string().max(rule.max, `Please keep this under ${rule.max} characters`)
    case 'email':
      return z.string().max(320, 'Please enter a valid email address').email('Please enter a valid email address')
    case 'zip':
      return z.string().regex(/^\d{5}$/, 'Please enter a 5-digit ZIP code')
    case 'count': {
      const { min, max } = rule
      return z.string().refine((v) => /^\d{1,4}$/.test(v) && Number(v) >= min && Number(v) <= max, `Please enter a whole number from ${min} to ${max}`)
    }
    case 'choice':
      return z.string().refine((v) => rule.options.includes(v), 'Please choose an option')
  }
}

export type ParsedApplication = {
  name: string | null
  email: string | null
  phone: string | null
  zip: string | null
  /** Label-keyed, in form order. */
  payload: Record<string, string>
}

export type ParseApplicationResult = { ok: true; fields: ParsedApplication } | { ok: false; fieldErrors: Record<string, string> }

function str(form: FormData, key: string): string {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

export function parseApplication(form: FormData, kind: ApplicationKind, state: string): ParseApplicationResult {
  const fields = applicationFields(kind)
  const values: Record<string, string> = {}
  const fieldErrors: Record<string, string> = {}
  for (const field of fields) {
    const value = str(form, field.name)
    values[field.name] = value
    if (value === '') {
      if (field.required) fieldErrors[field.name] = field.rule.kind === 'choice' ? 'Please choose an option' : 'Please fill in this field'
      continue
    }
    const result = fieldSchema(field.rule).safeParse(value)
    if (!result.success) fieldErrors[field.name] = result.error.issues[0]?.message ?? 'Please check this field'
  }
  if (kind === 'provider' && !fieldErrors.zip && !zipInState(values.zip, state)) {
    fieldErrors.zip = `Please enter a ZIP code in ${state.toUpperCase()}; this page is for cleaners in this state`
  }
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors }

  const payload: Record<string, string> = {}
  for (const field of fields) if (values[field.name] !== '') payload[field.label] = values[field.name]
  const orNull = (key: string) => (values[key] ? values[key] : null)
  return { ok: true, fields: { name: orNull('name'), email: orNull('email'), phone: orNull('phone'), zip: orNull('zip'), payload } }
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const

/** Campaign parameters the form carried over from the page URL, trimmed and capped. */
export function parseUtm(form: FormData): Record<string, string> | null {
  const out: Record<string, string> = {}
  for (const key of UTM_KEYS) {
    const value = str(form, key).slice(0, 200)
    if (value) out[key] = value
  }
  return Object.keys(out).length > 0 ? out : null
}

/** The answers in the order the form asks them (the database does not keep key order); unknown labels last. */
export function orderedAnswers(kind: ApplicationKind, payload: Record<string, string>): [string, string][] {
  const order = applicationFields(kind).map((f) => f.label)
  const rank = (label: string) => {
    const i = order.indexOf(label)
    return i === -1 ? order.length : i
  }
  return Object.entries(payload).sort(([a], [b]) => rank(a) - rank(b))
}
