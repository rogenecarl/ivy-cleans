// src/server/recruiting/states.ts
// The owner's state rules for recruiting (docs/recruiting/recruiting-pages-spec.md, "State tiers").
// BLOCKED is a hard-coded owner decision: no research or setting may ever remove a state from it.

export type StateTier = 'blocked' | 'attorney_review' | 'unemployment_risk' | 'standard'

export const BLOCKED_STATES: Readonly<Record<string, string>> = {
  CA: 'California',
  MA: 'Massachusetts',
  NJ: 'New Jersey',
  CT: 'Connecticut',
  VT: 'Vermont',
}

// the spec's partial list; Build 2's research and the attorney complete it
const UNEMPLOYMENT_RISK = new Set(['AK', 'DE', 'HI', 'IL', 'IN', 'LA', 'ME', 'WA'])

// states reviewed as plain contractor states so far
const STANDARD = new Set(['MN', 'FL', 'TX'])

export function isBlockedState(code: string): boolean {
  return Object.hasOwn(BLOCKED_STATES, code.trim().toUpperCase())
}

/** Any state not yet classified waits for a person: solo-cleaner pages stay held until legal review is recorded. */
export function stateTier(code: string): StateTier {
  const st = code.trim().toUpperCase()
  if (isBlockedState(st)) return 'blocked'
  if (UNEMPLOYMENT_RISK.has(st)) return 'unemployment_risk'
  if (STANDARD.has(st)) return 'standard'
  return 'attorney_review'
}

export function blockedStateMessage(code: string): string {
  const name = BLOCKED_STATES[code.trim().toUpperCase()] ?? code
  return `Ivy Cleans does not build sites or recruiting pages in ${name}.`
}
