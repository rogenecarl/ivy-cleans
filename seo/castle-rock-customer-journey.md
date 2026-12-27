# Customer journey: Ivy Cleans Castle Rock

Site: https://www.ivycleanscastlerock.com (city key `castle-rock`, target content file `content/castle-rock.json`, live Neon `ContentEntry` `kind='city', key='castle-rock'`).
Mapped: 2026-12-27.

Ivy Cleans Castle Rock is a local residential house-cleaning service-area business serving Castle Rock, CO (ZIP codes 80104, 80108, and 80109) and surrounding Douglas County communities. Cleaners go to the home. There is no public street address or map pin. Pricing is quote-only: this map never invents a dollar amount, a review, or a star rating. Facts used below come directly from the live Castle Rock city document and sitemap: serving since 2023, Rachel leading a crew of 4, 250 homes cleaned, phone (720) 466-8102, hours 8:00 AM to 5:00 PM daily.

## Existing money and support URLs

| Role | URLs |
| --- | --- |
| Home and packages | `/`, `/cleaning-services` |
| Services | `/services/standard-cleaning`, `/services/deep-cleaning`, `/services/move-in-move-out-cleaning`, `/services/apartment-cleaning`, `/services/airbnb-cleaning`, `/services/post-construction-cleaning`, `/services/pre-listing-cleaning` |
| Areas with pages | `/castle-pines`, `/parker`, `/larkspur`, `/sedalia`, `/franktown`, `/highlands-ranch`, `/the-meadows`, `/crystal-valley-ranch`, `/founders-village`, `/castlewood-ranch`, plus `/areas-we-serve` |
| Conversion and trust | `/book-now`, `/contact`, `/faq`, `/about`, `/blog`, `/privacy-policy` |
| Missing local guide | `/cleaning-tips` currently returns 404 (proposed in this upgrade). `/blog` currently shows "No posts yet." |

Local conditions that recur across Castle Rock buyer questions: 6,224-foot Palmer Divide elevation with winter indoor humidity below 15% (static dust on blinds, fans, and trim), rapid April-May swings between 70-degree days and wet blizzards (mud and road de-icer salt), hard municipal and well water (6.6-10.8 GPG municipal, higher in The Meadows and private wells in Larkspur and Sedalia), spring cottonwood and grass pollen plus ponderosa pine sap and needles, expansive Douglas County clay soil opening hairline baseboard gaps, summer wildfire smoke haze, and active new-build dust in Crystal Valley Ranch, The Meadows, and Parker.

---

## Stage 1: Unaware

### User mindset

Homeowners and renters in Castle Rock and Douglas County notice persistent household buildup and chalk it up to Colorado weather, altitude, or "I will catch up on Saturday." They have not framed the problem as hiring a residential cleaning service.

- **Subdivision homeowners** in The Meadows, Crystal Valley Ranch, Castlewood Ranch, and Founders Village see white mineral rings on frameless shower glass, static dust returning to two-story ceiling fans 24 hours after wiping, and fine dirt reappearing along baseboards.
- **Foothills and acreage owners** in Castle Pines, Larkspur, Sedalia, and Franktown track ponderosa pine sap, needles, arena dust, and red sandstone grit across mudrooms and hardwood floors.
- **Commuting families** driving I-25 to the Denver Tech Center or Colorado Springs lose weekends to winter salt residue on entry tile and spring clay mud from kids and dogs.

### Natural prompts (Google, ChatGPT, Perplexity, Reddit, YouTube)

1. "Why do my shower doors in Castle Rock get white hard water spots so fast even when I wipe them?"
2. "How do you stop dust from sticking to blinds and ceiling fans in Colorado's dry winter air?"
3. "Best way to get road salt and clay mud off entryway tile without scratching hardwood"
4. "How to remove ponderosa pine sap from engineered wood floors without ruining the finish"
5. "Why does dust keep showing up along the baseboards in a newer Colorado house?"

### Content strategy

- **Ship `/cleaning-tips`** (Castle Rock local guide) answering all 8 altitude, hard-water, snowmelt, pollen, clay-soil, smoke, and new-build dust questions with `FAQPage` and `Article` JSON-LD.
- **Route upward into money pages** from `/cleaning-tips` with contextual links to `/services/deep-cleaning`, `/services/standard-cleaning`, `/cleaning-services`, and `/book-now`.
- **Target YouTube / local Q&A topics** for future blog content (via Blogr.ai once active): descaling Castle Rock frameless shower glass, cleaning two-story great room fans, and spring mudroom resets.

---

## Stage 2: Problem-Aware

### User mindset

The homeowner knows regular weekend wiping is not keeping up. They recognize a specific cleaning problem (mineral scale, post-remodel drywall dust, move-out inspection deadline, or allergy triggers from spring pollen) and are weighing DIY fixes against bringing in a crew.

- **New-build and remodel homeowners** in Crystal Valley Ranch, The Meadows, and Parker realize drywall dust keeps coming out of vents and coating brand-new glass after contractors leave.
- **Renters and relocating families** in Castle Rock apartments, townhomes, and single-family rentals worry about lease move-out checklists and security deposit deductions.
- **Home sellers and listing agents** preparing for photography in Castle Pines, Highlands Ranch, or Founders Village need baseboards, tracks, glass, and kitchens spotless before showings.

### Natural prompts (Google, ChatGPT, Perplexity, Nextdoor)

1. "How do I get drywall dust out of window tracks and vents after a remodel in Castle Rock?"
2. "What do landlords in Douglas County check during a move-out cleaning inspection?"
3. "Is a deep house cleaning worth it for hard water buildup and baseboards before starting recurring cleaning?"
4. "How do you clean a two-story house with high ceiling fans and a walk-out basement before listing it for sale?"
5. "What actually helps with spring cottonwood pollen and dust allergies inside a Front Range home?"

### Content strategy

- **Strengthen contextual body links** from area pages (`/crystal-valley-ranch`, `/parker`, `/the-meadows`, `/castle-pines`) into `/services/post-construction-cleaning`, `/services/deep-cleaning`, and `/services/move-in-move-out-cleaning`.
- **Lead every service page with answer-first opening copy** explaining exactly what that visit fixes in a Castle Rock home (descaling mineral film, HEPA vacuuming pollen/grit, high-reach dusting, walk-out basement floors).
- **Future blog topics** (for Blogr.ai): Castle Rock move-out cleaning checklist, post-construction dust cleanup sequence, and pre-listing cleaning checklist for Douglas County sellers.

---

## Stage 3: Solution-Aware

### User mindset

The buyer has decided to hire a residential house cleaner in Castle Rock and is comparing service types (standard recurring vs deep clean vs move-out vs post-construction) and asking how local companies quote, staff, and schedule visits.

- They want to know what is included in each package without calling five companies first.
- They check whether a company brings its own supplies and HEPA vacuums, whether crews are insured, and whether the company actually serves their ZIP code (80104, 80108, 80109) or town (Castle Pines, Parker, Larkspur, Sedalia, Franktown, Highlands Ranch).

### Natural prompts (Google, ChatGPT, Perplexity, Claude)

1. "What is the difference between a standard house cleaning and a deep cleaning in Castle Rock, CO?"
2. "Who does residential move-out cleaning in Castle Rock and Castle Pines?"
3. "Looking for a reliable insured house cleaner in The Meadows or Crystal Valley Ranch"
4. "Do house cleaners in Castle Rock bring their own descaler and HEPA vacuums?"
5. "How do residential cleaning quotes work in Castle Rock for a 3-bedroom home with a finished basement?"

### Content strategy

- **Keep `/cleaning-services` distinct from `/`** as the packages comparison hub, linked directly from the homepage hero and every service and area page.
- **Keep `/llms.txt` accurate and complete** so ChatGPT, Perplexity, Claude, and Gemini cite Ivy Cleans Castle Rock with the right services, all 10 service areas, phone `(720) 466-8102`, and quote-only policy.
- **Add reciprocal neighbor links for `/the-meadows`** (connecting to `/castle-pines` and `/sedalia`) so local area-page crawls and buyers exploring nearby neighborhoods move smoothly across Douglas County pages.

---

## Stage 4: Product-Aware

### User mindset

The buyer has seen Ivy Cleans Castle Rock in Google search, an AI answer, or a neighbor mention. They are evaluating trust, local proof, scope, and booking friction before requesting a quote.

- They check `/about` to see if Ivy Cleans is a real local crew or a faceless call center (Rachel leads a local crew of 4, serving Castle Rock since 2023, 250 homes cleaned).
- They check `/faq` for payment rules, supplies, arrival windows, and cancellation terms.
- They check their specific neighborhood page (e.g., `/castle-pines`, `/founders-village`, `/larkspur`) to confirm Ivy Cleans knows local home layouts and water/access quirks.

### Natural prompts (Google, ChatGPT, Perplexity)

1. "Ivy Cleans Castle Rock services and areas served"
2. "Does Ivy Cleans clean homes in Sedalia, Franktown, and Larkspur?"
3. "How do I get a free house cleaning quote from Ivy Cleans in Castle Rock?"
4. "Does Ivy Cleans Castle Rock take credit cards and bring their own cleaning supplies?"
5. "What hours is Ivy Cleans Castle Rock open for booking and support?"

### Content strategy

- **Ensure `content/castle-rock.json` is committed to the repo** as the static fallback alongside Neon `ContentEntry`, so a database blip never 404s trust pages (`/about`, `/faq`, `/contact`).
- **Keep NAP and hours 100% consistent** across `LocalBusiness` JSON-LD, `/contact`, `/llms.txt`, and footer: phone `(720) 466-8102`, hours 8:00 AM to 5:00 PM daily, locality-only `Castle Rock, CO`, no street address or map pin.
- **Keep `/about` and `/faq` grounded in verified local facts only** (no invented reviews, star ratings, or dollar prices).

---

## Stage 5: Most Aware

### User mindset

The buyer is ready to request a quote or book a visit today. They want the shortest path to tell Rachel's crew about their home (bedrooms, bathrooms, finished basement, pets, timing) and get a clear quote.

### Natural prompts (Google, mobile voice search, direct)

1. "Book house cleaning Castle Rock CO Ivy Cleans"
2. "Ivy Cleans Castle Rock phone number"
3. "Schedule deep cleaning Castle Rock 80108"
4. "Request move out cleaning quote Castle Rock CO"

### Content strategy

- **Direct conversion paths on every page**: contextual quote links to `/book-now` in the homepage hero, `/cleaning-tips`, service pages, and area pages, plus click-to-call `(720) 466-8102`.
- **Keep `/book-now` fast, indexable, and friction-free** (200 OK, clean canonical, aligned H1 and title).
- **Retention touchpoints**: after a first deep clean, move-in clean, or post-construction clean, guide satisfied households into biweekly or monthly `/services/standard-cleaning` to stay ahead of Front Range dust and hard-water buildup.

---

## Prioritized content and SEO calendar (Castle Rock only)

| Priority | Action | Target URL / File | Funnel Stage | Notes |
| --- | --- | --- | --- | --- |
| 1 | Commit `content/castle-rock.json` + register in `_cities.json` / `_domains.json` | `content/castle-rock.json` | All stages | Eliminates Neon-only SPOF; enables CI `check:duplication` and `check:links` |
| 2 | Fix 3 intra-city suburb verbatim-run collisions + 48 curly-quote unslop hits | `content/castle-rock.json` + Neon | Problem / Solution | Required to pass `pnpm check:duplication` and `unslop-seo` |
| 3 | Ship Castle Rock local `/cleaning-tips` guide (8 local FAQs + JSON-LD) | `src/site/data/cleaning-tips.ts` | Unaware / Problem | Fixes live 404; captures altitude dust, hard water, road salt, pollen queries |
| 4 | Add contextual links to `/services/post-construction-cleaning`, `/cleaning-services`, `/book-now` + `the-meadows` neighbors | `content/castle-rock.json` + Neon | Problem / Solution / Most Aware | Lifts post-construction inbound links from 3 to 5+; connects isolated Meadows page |
| 5 | Expand `/cleaning-subcontract-work/castle-rock-co` meta description (119 -> 142 chars) | Shared recruiting template (flag for owner) | Partner recruiting | Currently below 135-155 char target |
| 6 | Launch local blog posts via Blogr.ai (separate setup) | `/blog` | Unaware / Problem | Resolves empty "No posts yet" state on indexed `/blog` page |
