// The SEO audit's markup fixes: a tap-to-call phone on inner pages, and one H1 on pages that had none.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import InnerFooter from '@/site/components/inner/InnerFooter'
import ContactInfo from '@/site/components/contact/ContactInfo'
import ContactHeader from '@/site/components/contact/ContactHeader'
import PlansHeader from '@/site/components/cleaning-services/PlansHeader'
import TopBar from '@/site/components/TopBar'
import Footer from '@/site/components/Footer'
import { siteData } from '@/site/data/site'
import { contactData } from '@/site/data/contact'
import { getCity } from '@/server/content/store'

const c = await getCity('minneapolis')
const tel = `<a href="${c.phoneHref}">${c.phone}</a>`

describe('inner pages: the phone is a tap-to-call link', () => {
  it('in the inner footer', () => {
    const { site, innerSite } = siteData(c)
    expect(renderToStaticMarkup(<InnerFooter site={site} innerSite={innerSite} />)).toContain(tel)
  })

  it('in the contact page info column', () => {
    expect(renderToStaticMarkup(<ContactInfo contactInfo={contactData(c).contactInfo} />)).toContain(tel)
  })
})

describe('pages that had no H1 get one', () => {
  it('/cleaning-services', () => {
    expect(renderToStaticMarkup(<PlansHeader city="Minneapolis" state="MN" />)).toMatch(
      /<h1[^>]*>House Cleaning Services in Minneapolis, MN<\/h1>/,
    )
  })

  it('/contact: the banner heading only, not the form one', () => {
    const { contactHeader } = contactData(c)
    expect(renderToStaticMarkup(<ContactHeader variant="banner" contactHeader={contactHeader} />)).toMatch(
      /<h1[^>]*>Contact Ivy Cleans in Minneapolis, MN<\/h1>/,
    )
    expect(renderToStaticMarkup(<ContactHeader variant="form" contactHeader={contactHeader} />)).not.toContain('<h1')
  })
})

describe('front-page labels are not headings', () => {
  it('renders FEATURED IN as a paragraph, not an h3 after the hero h1', () => {
    // FeaturedIn loads Raleway through next/font, which this suite cannot call.
    const src = readFileSync('src/site/components/FeaturedIn.tsx', 'utf8')
    expect(src).toContain('FEATURED IN:')
    expect(src).not.toMatch(/<h[1-6][\s>]/)
    expect(src).toMatch(/<p[\s\S]*FEATURED IN:/)
  })

  it('renders the top-bar contact labels as paragraphs, so the page does not start at h3', () => {
    const { site } = siteData(c)
    const html = renderToStaticMarkup(<TopBar site={site} homeHref="/" />)
    expect(html).not.toMatch(/<h[1-6]/)
    expect(html).toContain('Prefer to call?')
    expect(html).toContain('Email')
  })

  it('renders the footer copyright as a paragraph, so h3 is not followed by h5', () => {
    const { site, innerSite } = siteData(c)
    const html = renderToStaticMarkup(
      <Footer site={site} innerSite={innerSite} quickLinks={[{ label: 'Home', href: '/' }]} />,
    )
    expect(html).toContain(innerSite.copyright)
    expect(html).not.toMatch(/<h5/)
    expect(html).toMatch(new RegExp(`<p[^>]*>${innerSite.copyright.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</p>`))
  })

  it('uses a statement, not a question, for the last homepage CTA', () => {
    const src = readFileSync('src/app/(sites)/[city]/(front)/page.tsx', 'utf8')
    expect(src).toContain('Schedule house cleaning in ${c.city}')
    expect(src).not.toContain('Ready to schedule house cleaning in ${c.city}?')
  })
})
