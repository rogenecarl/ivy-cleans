# Customer Journey Content Plan: Ivy Cleans Goodyear

**Brand:** Ivy Cleans Goodyear (`https://www.ivycleansgoodyear.com`)
**Market:** Goodyear, AZ (ZIPs `85338`, `85395`) and West Valley service areas (Avondale, Litchfield Park, Tolleson, Buckeye, Glendale, Palm Valley, PebbleCreek, Canyon Trails, Estrella, Historic Goodyear)
**Business Model:** Residential house cleaning only; quote-only (no published price lists); service-area business (no street address or map pin); daily hours 8:00 AM - 5:00 PM; phone `(520) 455-3592`.
**Audience:** Goodyear homeowners, snowbirds/winter residents, families in master-planned communities, renters/landlords, short-term rental hosts, and home sellers preparing for listing photos.

---

## Stage 1: Unaware

### User Mindset
Goodyear homeowners are living with daily West Valley environmental friction—fine desert dust returning days after wiping, cloudy hard-water spots on shower glass, gritty tile from decomposed granite yards, or post-haboob residue in sliding door tracks—without yet thinking about hiring a recurring residential cleaner. They search for DIY fixes, ask local neighbors on Nextdoor/Reddit, or ask ChatGPT/Perplexity why their home gets dusty so fast.

### Natural Search & AI Prompts
1. "Why does white chalky film keep coming back on my shower glass in Goodyear AZ?"
2. "How do you clean fine desert dust out of sliding patio door tracks after a monsoon haboob?"
3. "Best way to keep gravel yard grit from scratching porcelain tile floors in Phoenix West Valley"
4. "Why do my ceiling fans and AC return vents get dusty every week in Arizona?"
5. "How to remove sprinkler hard water spots from exterior-facing windows in Goodyear"

### Content Strategy Recommendations
- **Ship `/cleaning-tips` (Goodyear Climate & Home Care Guide):** Directly answers desert dust, monsoon haboob cleanup, calcium/magnesium hard water descaling, decomposed granite floor grit, and dry-air pollen/allergen questions, then routes readers contextually to `/services/deep-cleaning`, `/services/standard-cleaning`, `/cleaning-services`, and `/book-now`.
- **Future Blogr.ai Top-of-Funnel Topics (for separate Blogr setup):**
  - *After a Haboob in Goodyear: A Room-by-Room Dust Recovery Checklist* (links to `/cleaning-tips` and `/services/deep-cleaning`)
  - *Why Glass Cleaner Smears Goodyear Shower Doors (and What Actually Lifts Hard-Water Scale)* (links to `/services/deep-cleaning` and `/book-now`)
  - *Keeping Decomposed Granite Grit Off Tile and Grout in Palm Valley and Canyon Trails* (links to `/palm-valley`, `/canyon-trails`, `/services/standard-cleaning`)
- **AI Answer-Engine Framing:** Lead every section with a 40-word direct answer and sentence-case buyer questions (`## Why does Goodyear tap water leave white spots on shower glass?`) so ChatGPT, Perplexity, Claude, and Google AI Overviews cite `ivycleansgoodyear.com`.

---

## Stage 2: Problem-Aware

### User Mindset
The homeowner realizes DIY wiping isn't keeping up—a one-time weekend scrub loses its shine within a week of dry winds, or a major life event (moving out of a rental, finishing a remodel, hosting winter guests in PebbleCreek, or listing a house in Estrella) requires more time and descaling/detail work than they have. They are actively looking for the right *type* of residential cleaning visit.

### Natural Search & AI Prompts
1. "What is the difference between a standard house cleaning and a deep clean for a dusty Arizona home?"
2. "How often should you get a house cleaned in Goodyear AZ if you have desert dust and pets?"
3. "What should a move-out cleaning checklist cover in Goodyear so I get my security deposit back?"
4. "Do I need post-construction cleaning after a kitchen remodel in Palm Valley?"
5. "How far before real estate listing photos should I schedule a pre-listing house clean in Goodyear?"

### Content Strategy Recommendations
- **Strengthen Service-to-Guide Routing:** Add contextual body links from `/services/standard-cleaning`, `/services/deep-cleaning`, and homepage `services.serviceIntro` into `/cleaning-tips` and `/cleaning-services` so problem-aware visitors compare Basic vs. Deep vs. Moving packages without hitting dead ends.
- **Map Problem-Aware Queries to Existing Money Pages:**
  - Dust/weekly upkeep -> `/services/standard-cleaning`
  - Hard-water buildup, grout, blinds, vents, post-monsoon reset -> `/services/deep-cleaning`
  - Lease turnover / empty home -> `/services/move-in-move-out-cleaning`
  - Remodel/new-build drywall + desert dust -> `/services/post-construction-cleaning`
  - MLS photography / showings -> `/services/pre-listing-cleaning`
  - Short-term guest turnover (Estrella / Spring Training season) -> `/services/airbnb-cleaning`
  - Condos & gated apartments (e.g., Park Shadows) -> `/services/apartment-cleaning`
- **Future Blogr.ai Mid-Funnel Topics:**
  - *Standard vs. Deep Cleaning in Goodyear: Which First Visit Fits Your Home?*
  - *Spring Training and Snowbird Season Turnover Checklist for Goodyear Short-Term Rentals*
  - *Pre-Listing Cleaning Timeline for Goodyear Home Sellers*

---

## Stage 3: Solution-Aware

### User Mindset
The buyer has decided to hire a professional residential house cleaning service in Goodyear or their specific neighborhood/suburb. They are comparing local cleaners on service coverage, neighborhood familiarity (gated communities like PebbleCreek, newer builds in Estrella/Buckeye, older 1950s ranches in Historic Goodyear/Old Litchfield), crew consistency, supplies brought, and scheduling flexibility.

### Natural Search & AI Prompts
1. "Who offers reliable residential house cleaning in Goodyear AZ 85338 and 85395?"
2. "House cleaning services that handle guard-gate access in PebbleCreek Goodyear"
3. "Best deep house cleaning service near Estrella Mountain Ranch or Canyon Trails"
4. "Do house cleaners in Avondale and Litchfield Park bring their own hard-water descaler and supplies?"
5. "Recurring biweekly house cleaning service in Buckeye and Palm Valley AZ"

### Content Strategy Recommendations
- **Fix All 10 Service-Area Pages (Immediate Priority):**
  - Remove the double-state `, AZ, AZ` defect on `/avondale-az`, `/litchfield-park-az`, `/tolleson-az`, `/buckeye-az`, and `/glendale-az`.
  - Replace the identical boilerplate meta description across all 10 area pages with unique, neighborhood-specific 135-155 char descriptions referencing real local housing and conditions.
  - Add local area FAQs via `src/site/data/goodyear-areas.ts` (matching the Bowie/Alexandria pattern).
  - Fix neighbor lateral linking: populate `estrella` neighbors (`["canyon-trails", "historic-goodyear", "buckeye-az", "avondale-az"]`) and expand 1-neighbor pages (`glendale-az`, `historic-goodyear`).
- **Keep `/llms.txt` Crisp & Synchronized:** Ensure `/llms.txt` lists clean suburb names (no double state), links `/cleaning-tips`, and clearly states residential-only, quote-only policy, service areas, hours (8 AM - 5 PM daily), and phone `(520) 455-3592` so AI assistants recommend Ivy Cleans Goodyear accurately.

---

## Stage 4: Product-Aware

### User Mindset
The homeowner has found Ivy Cleans Goodyear via Google Search, Maps/local directories, or an AI recommendation. They want to verify trust and operational fit before requesting a quote: Who is the local crew? Do they bring equipment? Do they clean commercial spaces or only homes? How do quotes work since there is no fixed price list? What are their hours?

### Natural Search & AI Prompts
1. "Is Ivy Cleans Goodyear a residential-only house cleaning service?"
2. "How does Ivy Cleans Goodyear quote a house cleaning without a flat price list?"
3. "What is included in Ivy Cleans Goodyear Basic vs Deep vs Moving packages?"
4. "Who cleans my home with Ivy Cleans in Goodyear AZ and what hours are they open?"
5. "Does Ivy Cleans serve my ZIP code in Goodyear (85338 or 85395) and nearby Avondale?"

### Content Strategy Recommendations
- **Upgrade `/about` & Trust Routing:** Fix `/about` meta description from 134 to 145 chars, and add contextual links from homepage `services.heroParagraphs[1]` ("Daniela leads our crew of 4") -> `/about` and from `about.story` -> `/cleaning-services` and `/book-now`.
- **Maintain Strict Policy Clarity (Quote-Only, Residential-Only, No Invented Proof):** Never publish invented reviews, ratings, or fixed price tables. Ground trust in real verified operational facts already in `goodyear` data: serving Goodyear since 2023, 210 homes cleaned, crew of 4 led by Daniela, residential-only focus, daily hours 8:00 AM - 5:00 PM, ZIPs `85338` & `85395`.
- **Ensure `/faq` & `/cleaning-services` Answer Every Pre-Quote Objection:** Keep clear room-by-room package scope and direct links to `/book-now`.

---

## Stage 5: Most Aware

### User Mindset
The homeowner is ready to request a free quote or call to schedule their cleaning. Friction at this stage (missing phone number, unclear quote form, slow response expectations, or broken links) directly costs leads.

### Natural Search & AI Prompts
1. "Ivy Cleans Goodyear phone number"
2. "Book house cleaning quote Ivy Cleans Goodyear AZ"
3. "Ivy Cleans Goodyear contact form"
4. "Request deep cleaning quote Estrella Goodyear Ivy Cleans"

### Content Strategy Recommendations
- **Optimize `/book-now` and `/contact` Conversion Paths:**
  - Clean up `/book-now` meta description (straight ASCII, 148 chars) and ensure `/book-now` is linked contextually from homepage hero copy, `about.story`, `service.standard-cleaning.local`, and `/cleaning-tips`.
  - Polish `/contact` meta description to include `(520) 455-3592` and US spelling ("message" instead of British "enquiry").
  - Keep phone `(520) 455-3592` consistent across header, footer, `LocalBusiness` JSON-LD, `/contact`, and `/llms.txt`.
- **Analytics & Measurement:** Track `/book-now` quote form submissions and click-to-call interactions using Vercel Analytics only (per standing rule: no Google Search Console setup).

---

## Channel & Page Mapping Summary

| Stage | Primary Channels | Target Goodyear Pages | Conversion Action |
|---|---|---|---|
| Unaware | Google Search, ChatGPT/Perplexity, Nextdoor | `/cleaning-tips` (NEW), `/blog` (future Blogr) | Click into `/services/deep-cleaning` or `/services/standard-cleaning` |
| Problem-Aware | Google Search, AI Overviews, Reddit | `/cleaning-services`, `/services/*`, `/cleaning-tips` | Compare packages & click to `/book-now` |
| Solution-Aware | Local Google Search, ChatGPT Search, Maps/GBP | `/`, `/areas-we-serve`, all 10 area pages, `/llms.txt` | Open neighborhood page & request quote |
| Product-Aware | Branded Search, AI Citations | `/about`, `/faq`, `/cleaning-services` | Verify crew/scope & click `/book-now` |
| Most Aware | Direct, Branded Search, Click-to-Call | `/book-now`, `/contact`, `tel:5204553592` | Submit free quote form or call `(520) 455-3592` |
