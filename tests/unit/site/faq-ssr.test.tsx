import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Faq from '@/site/components/Faq'
import FaqAccordion from '@/site/components/faq-page/FaqAccordion'
import { faqs } from '@/site/data/faqs'
import { faqPageItems } from '@/site/data/faq-page'

describe('FAQ answers are in the server-rendered HTML', () => {
  it('front-page accordion includes every answer, with collapsed items hidden', () => {
    const html = renderToStaticMarkup(<Faq />)
    for (const item of faqs) {
      expect(html).toContain(item.q)
      expect(html).toContain(item.a)
    }
    expect(html.match(/aria-expanded="true"/g)?.length).toBe(1)
    expect(html.match(/aria-expanded="false"/g)?.length).toBe(faqs.length - 1)
    expect(html.match(/\shidden(=""|>|\s)/g)?.length).toBe(faqs.length - 1)
  })

  it('/faq accordion includes every answer, with collapsed items hidden', () => {
    const html = renderToStaticMarkup(<FaqAccordion />)
    for (const item of faqPageItems) {
      expect(html).toContain(item.q)
      expect(html).toContain(item.a)
    }
    expect(html.match(/aria-expanded="true"/g)?.length).toBe(1)
    expect(html.match(/aria-expanded="false"/g)?.length).toBe(faqPageItems.length - 1)
    expect(html.match(/\shidden(=""|>|\s)/g)?.length).toBe(faqPageItems.length - 1)
  })
})
