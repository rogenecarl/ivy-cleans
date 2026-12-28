import type { CityContent, CityGuideContent } from '@/server/content/types'
import { cityHref } from '@/server/content/interpolate'
import { isMinneapolis } from './clone-city'
import { absoluteHref, cityOrigin } from './seo'

export const CLEANING_TIPS_PATH = '/cleaning-tips'

export type GuideFaq = { q: string; a: string }

export type GuideLink = { label: string; href: string }

export type CityGuide = {
  path: string
  navLabel: string
  meta: { title: string; description: string }
  h1: string
  eyebrow: string
  intro: string
  hubLead: string
  faqs: GuideFaq[]
  links: GuideLink[]
}

function fromDocument(c: CityContent, guide: CityGuideContent): CityGuide {
  return {
    path: CLEANING_TIPS_PATH,
    navLabel: 'Cleaning Tips',
    meta: guide.meta,
    h1: guide.h1,
    eyebrow: 'LOCAL GUIDE',
    intro: guide.intro,
    hubLead: guide.hubLead,
    faqs: guide.faqs,
    links: guide.links.map((link) => ({ label: link.label, href: cityHref(c, link.href) })),
  }
}

export function cityGuide(c: CityContent): CityGuide | null {
  if (isMinneapolis(c)) return null
  if (c.guide) return fromDocument(c, c.guide)
  return null
}

export function guideFaqJsonLd(guide: CityGuide): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

export function guideArticleJsonLd(c: CityContent, guide: CityGuide): Record<string, unknown> {
  const url = cityOrigin(c) ? absoluteHref(c, guide.path) : guide.path
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.h1,
    description: guide.meta.description,
    about: { '@type': 'City', name: c.city },
    author: { '@type': 'Organization', name: 'Ivy Cleans' },
    url,
    mainEntityOfPage: url,
  }
}
