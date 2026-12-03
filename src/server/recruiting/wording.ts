// src/server/recruiting/wording.ts
// The contractor wording rules (docs/recruiting/recruiting-pages-spec.md, "Wording rules"), pure.
// Every recruiting page, form, email and settings value passes blockedTerms(); solo-cleaner pages also pass
// missingStatements(). Cleaners are independent contractors: nothing may read like an employee job ad.

type Rule = { term: string; pattern: RegExp }

// whole words, plurals and verb forms; "jobs" is allowed on purpose (it is the search term)
const BLOCKED: readonly Rule[] = [
  { term: 'employee', pattern: /\bemployees?\b/i },
  { term: 'employer', pattern: /\bemployers?\b/i },
  { term: 'employment', pattern: /\bemployments?\b/i },
  { term: 'staff', pattern: /\bstaff(s|ed|ing)?\b/i },
  { term: 'hire', pattern: /\bhir(e|es|ed|ing)\b/i },
  { term: 'W-2', pattern: /\bW-?2s?\b/i },
  { term: 'wage', pattern: /\bwages?\b/i },
  { term: 'salary', pattern: /\bsalar(y|ies|ied)\b/i },
  { term: 'overtime', pattern: /\bovertimes?\b/i },
  { term: 'shift', pattern: /\bshifts?\b/i },
  { term: 'supervisor', pattern: /\bsupervis(or|ors|e|es|ed|ing|ion)\b/i },
  { term: 'manager', pattern: /\bmanagers?\b/i },
  { term: 'uniform', pattern: /\buniforms?\b/i },
  { term: 'training provided', pattern: /\btraining (is )?provided\b/i },
  { term: 'paid training', pattern: /\bpaid trainings?\b/i },
  { term: 'we train', pattern: /\bwe (will )?train\b/i },
  { term: 'supplies provided', pattern: /\bsupplies (are )?provided\b/i },
  { term: 'equipment provided', pattern: /\bequipment (is )?provided\b/i },
  { term: 'benefits', pattern: /\bbenefits?\b/i },
  { term: 'paid time off', pattern: /\bpaid time off\b/i },
  { term: 'PTO', pattern: /\bPTO\b/i },
  { term: 'sick leave', pattern: /\bsick leaves?\b/i },
]

// "schedule" only where the cleaner sets it: "your schedule", "your own schedule"
const SCHEDULE = /\bschedul(e|es|ed|ing)\b/gi
const CLEANER_OWNS_SCHEDULE = /\byour (own )?$/i

/** Every blocked term in `text`, each named once, in table order. */
export function blockedTerms(text: string): string[] {
  const found = BLOCKED.filter((rule) => rule.pattern.test(text)).map((rule) => rule.term)
  for (const match of text.matchAll(SCHEDULE)) {
    const before = text.slice(Math.max(0, match.index - 12), match.index)
    if (!CLEANER_OWNS_SCHEDULE.test(before)) {
      found.push('schedule')
      break
    }
  }
  return found
}

/** Blocked terms in a JSON-LD node's values; property names (employmentType, hiringOrganization) are exempt. */
export function blockedTermsInValues(node: unknown): string[] {
  const values: string[] = []
  const walk = (v: unknown) => {
    if (typeof v === 'string') values.push(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v !== null && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(node)
  return blockedTerms(values.join('\n'))
}

export type SoloPageText = {
  title: string
  /** The opening paragraph under the H1. */
  opening: string
  /** Every visible word on the page, the opening included. */
  body: string
}

const REQUIRED: readonly { statement: string; test: (p: SoloPageText) => boolean }[] = [
  {
    statement: '"independent contractor" in the title or first paragraph',
    test: (p) => /\bindependent contractors?\b/i.test(`${p.title}\n${p.opening}`),
  },
  { statement: 'pay stated per job or as a percentage of the job', test: (p) => /\bper (job|clean)\b|\b(%|percent) of (each|the) job\b/i.test(p.body) },
  {
    statement: 'cleaners choose which jobs to accept and set their own availability',
    test: (p) => /\b(choose|pick|accept)\b[^.]*\bjobs?\b/i.test(p.body) && /\byour own availability\b|\bset your availability\b/i.test(p.body),
  },
  { statement: 'cleaners bring their own supplies and equipment', test: (p) => /\byour own (cleaning )?supplies and equipment\b/i.test(p.body) },
  {
    statement: 'cleaners are free to work for other companies and their own clients',
    test: (p) => /\bfree to work for other (companies|cleaning companies)\b/i.test(p.body) && /\byour own clients\b/i.test(p.body),
  },
  { statement: 'quality described as standards for the finished result', test: (p) => /\bstandards?\b[^.]*\b(finished|result)/i.test(p.body) },
]

/** The required contractor statements a solo-cleaner page is missing. */
export function missingStatements(page: SoloPageText): string[] {
  return REQUIRED.filter((r) => !r.test(page)).map((r) => r.statement)
}
