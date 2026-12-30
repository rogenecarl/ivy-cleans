// src/server/content/validate.ts
// hand-rolled validation; accumulates every problem before throwing so one bad city 404s alone
import type { CityContent } from './types'

function isString(v: unknown): v is string {
  return typeof v === 'string'
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every(isString)
}

function isStringOrStringArray(v: unknown): v is string | string[] {
  return isString(v) || isStringArray(v)
}

function isStringOrNull(v: unknown): v is string | null {
  return v === null || isString(v)
}

function isCondition(v: unknown): v is { condition: string; implication: string; copySafe: boolean } {
  return (
    v !== null &&
    typeof v === 'object' &&
    isString((v as Record<string, unknown>).condition) &&
    isString((v as Record<string, unknown>).implication) &&
    typeof (v as Record<string, unknown>).copySafe === 'boolean'
  )
}

export function validateCityContent(raw: unknown): CityContent {
  const errors: string[] = []

  if (raw === null || typeof raw !== 'object') {
    throw new Error('invalid city document: not an object')
  }
  const doc = raw as Record<string, unknown>

  // -- top-level required strings --
  for (const field of ['city', 'state', 'phone', 'phoneHref', 'address', 'stateName', 'phoneDisplay'] as const) {
    if (!isString(doc[field]) || doc[field] === '') {
      errors.push(`${field} must be a non-empty string`)
    }
  }

  // -- status --
  if (doc.status !== 'draft' && doc.status !== 'live') {
    errors.push(`status must be 'draft' or 'live'`)
  }

  // a live city may not carry the finalizeDraft placeholder address (exact suffix, not the word 'pending')
  if (doc.status === 'live' && isString(doc.address) && / — address pending$/.test(doc.address)) {
    errors.push(
      'address is still the placeholder finalizeDraft writes for a blank field; a live city needs a real one (or none — see the contact page)',
    )
  }

  // -- domain (optional string) --
  if (doc.domain !== undefined && !isString(doc.domain)) {
    errors.push('domain must be a string when present')
  }

  // -- contactAddress (optional string) --
  if (doc.contactAddress !== undefined && !isString(doc.contactAddress)) {
    errors.push('contactAddress must be a string when present')
  }

  // -- provisioning (optional) --
  const provisioning = doc.provisioning
  if (provisioning !== undefined) {
    const pr = provisioning as Record<string, unknown>
    if (
      provisioning === null ||
      typeof provisioning !== 'object' ||
      !isString(pr.since) ||
      !isString(pr.domain)
    ) {
      errors.push('provisioning must be { since: string, domain: string } when present')
    }
  }

  // claims and sources (optional): the shapes the review panel and the publish gate read
  const isObj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)
  if (doc.claims !== undefined) {
    const ok =
      Array.isArray(doc.claims) &&
      doc.claims.every(
        (c) =>
          isObj(c) &&
          isString(c.id) &&
          isString(c.kind) &&
          isString(c.text) &&
          isString(c.status) &&
          (c.area === null || isString(c.area)) &&
          isStringArray(c.sources),
      )
    if (!ok) errors.push('claims must be a list of { id, area, kind, text, sources, status } when present')
  }
  if (doc.sources !== undefined) {
    const ok =
      Array.isArray(doc.sources) &&
      doc.sources.every((s) => isObj(s) && isString(s.id) && isString(s.url) && isString(s.title) && isStringArray(s.quotes))
    if (!ok) errors.push('sources must be a list of { id, url, title, quotes } when present')
  }

  // ops (optional): checked strictly since prompts use every field verbatim
  const ops = doc.ops
  if (ops !== undefined) {
    if (ops === null || typeof ops !== 'object' || Array.isArray(ops)) {
      errors.push('ops must be an object when present')
    } else {
      const o = ops as Record<string, unknown>
      // the recruiting block is checked field by field where it is read (recruitingFor ignores an invalid one), so a
      // bad setting can never take the customer site down
      if (o.recruiting !== undefined && (o.recruiting === null || typeof o.recruiting !== 'object' || Array.isArray(o.recruiting))) {
        errors.push('ops.recruiting must be an object when present')
      }
      if (o.zips !== undefined && !isStringArray(o.zips)) {
        errors.push('ops.zips must be an array of strings when present')
      }
      if (o.serviceAreaBusiness !== undefined && typeof o.serviceAreaBusiness !== 'boolean') {
        errors.push('ops.serviceAreaBusiness must be a boolean when present')
      }
      if (o.cityMap !== undefined && typeof o.cityMap !== 'boolean') {
        errors.push('ops.cityMap must be a boolean when present')
      }
      for (const field of ['servingSince', 'crewLead', 'insurance'] as const) {
        if (o[field] !== undefined && !isString(o[field])) {
          errors.push(`ops.${field} must be a string when present`)
        }
      }
      if (o.photos !== undefined) {
        if (!Array.isArray(o.photos)) {
          errors.push('ops.photos must be an array when present')
        } else {
          o.photos.forEach((photo, i) => {
            const ph = photo as Record<string, unknown>
            if (photo === null || typeof photo !== 'object' || !isString(ph.path) || !isString(ph.alt)) {
              errors.push(`ops.photos[${i}] must be { path: string, alt: string }`)
            }
          })
        }
      }
      if (o.profiles !== undefined) {
        if (!Array.isArray(o.profiles)) {
          errors.push('ops.profiles must be an array when present')
        } else {
          o.profiles.forEach((profile, i) => {
            const pr = profile as Record<string, unknown>
            if (
              profile === null ||
              typeof profile !== 'object' ||
              !isString(pr.label) ||
              !isString(pr.url) ||
              !/^https?:\/\//i.test(pr.url)
            ) {
              errors.push(`ops.profiles[${i}] must be { label: string, url: http(s) URL }`)
            }
          })
        }
      }
      for (const field of ['crewSize', 'homesCleaned'] as const) {
        if (o[field] !== undefined && !Number.isInteger(o[field])) {
          errors.push(`ops.${field} must be an integer when present`)
        }
      }
      if (o.reviews !== undefined) {
        if (!Array.isArray(o.reviews)) {
          errors.push('ops.reviews must be an array when present')
        } else {
          o.reviews.forEach((review, i) => {
            const r = review as Record<string, unknown>
            if (
              review === null ||
              typeof review !== 'object' ||
              !isString(r.quote) ||
              !isString(r.firstName) ||
              !isString(r.area) ||
              (r.date !== undefined && !isString(r.date))
            ) {
              // firstName and area are what make a quote checkable rather
              // than decorative; a review without them must not be published.
              errors.push(
                `ops.reviews[${i}] must be { quote: string, firstName: string, area: string, date?: string }`,
              )
            }
          })
        }
      }
    }
  }

  // -- research --
  const research = doc.research
  if (research === null || typeof research !== 'object') {
    errors.push('research must be an object')
  } else {
    const r = research as Record<string, unknown>
    if (!Array.isArray(r.suburbs)) {
      errors.push('research.suburbs must be an array')
    } else {
      r.suburbs.forEach((s, i) => {
        if (
          s === null ||
          typeof s !== 'object' ||
          !isString((s as Record<string, unknown>).name) ||
          !isString((s as Record<string, unknown>).slug) ||
          !isStringArray((s as Record<string, unknown>).subdivisions) ||
          !isString((s as Record<string, unknown>).housingCharacter) ||
          !Array.isArray((s as Record<string, unknown>).conditions) ||
          !((s as Record<string, unknown>).conditions as unknown[]).every(isCondition)  ||
          ((s as Record<string, unknown>).neighbors !== undefined &&
            !isStringArray((s as Record<string, unknown>).neighbors))
        ) {
          errors.push(
            `research.suburbs[${i}] must be { name: string, slug: string, subdivisions: string[], housingCharacter: string, conditions: Condition[], neighbors?: string[] }`,
          )
        }
      })
    }
    if (!isStringArray(r.zips)) {
      errors.push('research.zips must be an array of strings')
    }
    if (!Array.isArray(r.conditions) || !r.conditions.every(isCondition)) {
      errors.push('research.conditions must be an array of { condition: string, implication: string, copySafe: boolean }')
    }
    if (!isStringOrNull(r.mapEmbedUrl)) {
      errors.push('research.mapEmbedUrl must be a string or null')
    }
    // A document generated before this shape landed carries dead `landmarks`
    // data — reject it explicitly rather than silently dropping the field.
    if ('landmarks' in r) {
      errors.push('research.landmarks is no longer a valid field (moved to research.conditions)')
    }
  }

  // -- sections: object of string | string[] --
  const sections = doc.sections
  if (sections === null || typeof sections !== 'object' || Array.isArray(sections)) {
    errors.push('sections must be an object')
  } else {
    for (const [key, value] of Object.entries(sections as Record<string, unknown>)) {
      if (!isStringOrStringArray(value)) {
        errors.push(`sections.${key} must be a string or string[]`)
        continue
      }
      // generated copy never links anywhere: no URL, no domain, and never another city's site
      for (const text of Array.isArray(value) ? value : [value]) {
        const hit = /https?:\/\/\S+|\bwww\.\S+|\bivycleans\.com\b/i.exec(text)
        if (hit) errors.push(`sections.${key} carries a link or domain ("${hit[0]}"); generated copy must not link anywhere`)
      }
    }
  }

  // -- links (optional): anchor verbatim in its slot, href a path on this site --
  const links = doc.links
  if (links !== undefined) {
    if (links === null || typeof links !== 'object' || Array.isArray(links)) {
      errors.push('links must be an object keyed by slot id')
    } else {
      for (const [slot, list] of Object.entries(links as Record<string, unknown>)) {
        const text = (sections as Record<string, unknown> | null)?.[slot]
        const haystack = isString(text) ? text : isStringArray(text) ? text.join('\n') : undefined
        if (haystack === undefined) {
          errors.push(`links.${slot} has no string section to link from`)
          continue
        }
        if (!Array.isArray(list)) {
          errors.push(`links.${slot} must be an array`)
          continue
        }
        list.forEach((entry, i) => {
          const link = entry as Record<string, unknown>
          if (entry === null || typeof entry !== 'object' || !isString(link.anchor) || !isString(link.href)) {
            errors.push(`links.${slot}[${i}] must be { anchor: string, href: string }`)
            return
          }
          if (!haystack.includes(link.anchor)) {
            errors.push(`links.${slot}[${i}] anchor "${link.anchor}" is not in the copy verbatim`)
          }
          if (!/^\/(?!\/)/.test(link.href)) {
            errors.push(`links.${slot}[${i}] href "${link.href}" must be a path on this site — no link may leave the tenant`)
          }
        })
      }
    }
  }

  // -- maps: three keys, each string | null --
  const maps = doc.maps
  if (maps === null || typeof maps !== 'object') {
    errors.push('maps must be an object with front, home, contact')
  } else {
    const m = maps as Record<string, unknown>
    for (const key of ['front', 'home', 'contact'] as const) {
      if (!isStringOrNull(m[key])) {
        errors.push(`maps.${key} must be a string or null`)
      }
    }
  }

  // -- hasSuburbPages --
  if (typeof doc.hasSuburbPages !== 'boolean') {
    errors.push('hasSuburbPages must be a boolean')
  }

  const isFaq = (v: unknown): boolean =>
    isObj(v) && isString((v as Record<string, unknown>).q) && isString((v as Record<string, unknown>).a)

  if (doc.areaSeo !== undefined) {
    if (doc.areaSeo === null || typeof doc.areaSeo !== 'object' || Array.isArray(doc.areaSeo)) {
      errors.push('areaSeo must be an object keyed by area slug when present')
    } else {
      for (const [slug, value] of Object.entries(doc.areaSeo as Record<string, unknown>)) {
        const row = value as Record<string, unknown>
        const linksOk =
          Array.isArray(row?.neighborLinks) &&
          row.neighborLinks.every(
            (link) => isObj(link) && isString(link.slug) && isString(link.label),
          )
        const faqsOk = Array.isArray(row?.faqs) && row.faqs.every(isFaq)
        if (
          !isObj(value) ||
          !isString(row.title) ||
          !isString(row.h1) ||
          !isString(row.description) ||
          !linksOk ||
          !faqsOk
        ) {
          errors.push(
            `areaSeo.${slug} must be { title, h1, description, neighborLinks: { slug, label }[], faqs: { q, a }[] }`,
          )
        }
      }
    }
  }

  if (doc.guide !== undefined) {
    const g = doc.guide as Record<string, unknown>
    const meta = g?.meta as Record<string, unknown> | undefined
    const linksOk =
      Array.isArray(g?.links) &&
      g.links.every((link) => isObj(link) && isString(link.label) && isString(link.href) && /^\/(?!\/)/.test(link.href))
    const faqsOk = Array.isArray(g?.faqs) && g.faqs.every(isFaq)
    if (
      !isObj(doc.guide) ||
      !isObj(meta) ||
      !isString(meta.title) ||
      !isString(meta.description) ||
      !isString(g.h1) ||
      !isString(g.intro) ||
      !isString(g.hubLead) ||
      !faqsOk ||
      !linksOk
    ) {
      errors.push(
        'guide must be { meta: { title, description }, h1, intro, hubLead, faqs: { q, a }[], links: { label, href }[] } when present',
      )
    }
  }

  if (errors.length > 0) {
    throw new Error('invalid city document: ' + errors.join('; '))
  }

  return doc as unknown as CityContent
}
