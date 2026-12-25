# SEO roast roadmap: Ivy Cleans Austin

Verdict: Austin can be crawled and booked, but the live site treated a service-area disclaimer as a street address, hid the city document from the repo fallback, and sold janitorial work on a house-cleaning homepage.

Audited live on 2026-12-25: `https://ivycleansaustin.com` 308s to `https://www.ivycleansaustin.com`. Checked with curl (status, robots, sitemap, canonicals, JSON-LD, AI user-agents). No Google Search Console, Ahrefs, or GBP access, so clicks, DR, referring domains, and index coverage were not measured.

Ivy Cleans Austin is a service-area business with no physical street address. Maps and the contact street line stay hidden. LocalBusiness JSON-LD uses a locality-only address (Austin, TX, US) plus `areaServed`.

| # | Tier | Issue | Revenue impact | Fix | Owner | Status |
|---|---|---|---|---|---|---|
| 1 | FATAL | Live LocalBusiness JSON-LD, contact page, and homepage map used “We are a service-area cleaning business…” as a street address | Google and visitors were shown a fake office, and the homepage map searched that sentence instead of Austin | Hide the map and contact street line; emit LocalBusiness with locality-only PostalAddress, telephone, url, and areaServed | agent | shipped |
| 2 | FATAL | `content/austin.json` was missing, so a Neon outage 404s Austin while other cities fall back to the deployed file | A database blip takes every Austin money page offline | Commit the live Austin document as the file fallback; production still reads the Neon `ContentEntry` row first | agent | shipped |
| 3 | REVENUE | Homepage and `/cleaning-services` shared the title “House Cleaning Services in Austin, TX” | Two money URLs competed for the same query and split the click | Packages page title is now “House Cleaning Packages in Austin, TX” | agent | shipped |
| 4 | REVENUE | Homepage copy claimed janitorial, commercial, and office cleaning | House-cleaning searchers bounce, and the page ranks for the wrong intent | Residential rewrite now runs for Austin (Minneapolis keeps the clone copy) | agent | shipped |
| 5 | REVENUE | `/cleaning-services` had only two contextual body links in | The packages page that explains Basic / Deep / Moving was weakly supported | Homepage packages band now links “Compare house cleaning packages” | agent | shipped |
| 6 | REVENUE | `/llms.txt` 404’d | AI search crawlers had no plain brief of Austin services, areas, phone, and quote policy | Dynamic per-tenant `/llms.txt` | agent | shipped |
| 7 | REVENUE | No public starting price; FAQ only says quotes are free | Quote-only pricing loses shoppers who compare dollar amounts before they call | Owner decides whether to publish real starting prices; do not invent them | owner | next |
| 8 | REVENUE | Homepage H1 is still the clone line “Cleaning Services Austin” | The visible heading undersells the house-cleaning query the title already targets | Owner decision: keep clone fidelity or switch the H1 to “House Cleaning in Austin, TX” | owner | next |
| 9 | COMPOUNDING | Search Console and GBP not checked in this roast | No evidence which Austin URLs are indexed or which queries convert | Verify the domain, submit the sitemap, connect GBP as a service-area business | owner | next |
| 10 | COMPOUNDING | Mueller is researched but has no area page | A named Austin neighborhood search has nowhere to land | Add Mueller as a suburb if the owner wants that URL | owner | next |
| 11 | COMPOUNDING | No Austin climate guide (`/cleaning-tips` 404s; Orlando has one) | Cedar fever, hard water, and pollen questions never reach a booking page | Write an Austin guide after the rows above ship | agent | later |

## Fluff (ignore until rows above ship)
- Apex `http://ivycleansaustin.com` takes two hops to `https://www.ivycleansaustin.com`; HTTPS apex is already a single 308.
- Homepage FAQ JSON-LD repeats the same ten questions as Minneapolis; area pages do not carry FAQ blocks.
- `robots.txt` allows `*` and does not name GPTBot separately; AI crawlers already get 200s.
