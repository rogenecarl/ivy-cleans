# Customer Journey Content Plan: Ivy Cleans Rockwall

**Brand:** Ivy Cleans Rockwall (`https://www.ivycleansrockwall.com`)
**Market:** Rockwall, TX (ZIPs `75032`, `75087`) + Heath, Fate, Rowlett, Royse City, McLendon-Chisholm, Wylie, Chandlers Landing, and The Shores
**Business Model:** Residential house cleaning only (no commercial/office/janitorial) · Quote-only (no published price lists) · Service-area business (no street address/map pin) · Daily 8:00 AM–5:00 PM · Phone: `(972) 435-9262`
**Local Differentiators:** 15–20 gpg very hard tap water, shrink-swell Houston Black clay soil, 65–75% summer humidity near Lake Ray Hubbard, spring oak pollen, rapid new-build dust in Fate/Heath/Royse City, gate-coordinated service in Chandlers Landing and Heath Golf & Yacht Club, Hannah's 4-person crew (220 homes cleaned since 2023).

---

## Stage 1: Unaware

### User Mindset
Rockwall-area homeowners and commuters (I-30 / Lake Ray Hubbard corridor) are not shopping for a cleaning service yet. They notice recurring household friction: white crust returning to shower glass days after scrubbing, yellow oak pollen coating window sills in spring, black clay mud drying on foyer tile after rain, or fine drywall/grading dust from nearby Fate or Heath subdivisions. They search for DIY fixes and local home-care explanations on Google, YouTube, Reddit (r/Rockwall, r/Dallas), and ChatGPT.

### Natural Search & AI Prompts
1. "Why does white chalky buildup come back on my shower glass so fast in Rockwall TX?"
2. "How do I get dried black clay mud out of foyer grout and hardwood floors without scratching?"
3. "Why is there dust packed under my baseboards in Texas even after I vacuum?"
4. "Best way to keep bathroom grout from mildewing during humid North Texas summers"
5. "How to keep construction dust out of a new build home in Fate TX"

### Content Strategy Recommendations
- **Ship `/cleaning-tips` immediately** (currently 404): Publish the Rockwall Local Cleaning Guide covering 15–20 gpg hard water, Houston Black clay baseboard gaps, oak pollen season, and 65–75% summer humidity with `FAQPage` + `Article` JSON-LD.
- **Structure every section for AI citations:** Put a 1–2 sentence direct answer in the first 40 words under each question H2 so ChatGPT, Perplexity, and Google AI Overviews quote Ivy Cleans Rockwall as the local authority.
- **Route readers into money pages:** Include contextual upper-body links from `/cleaning-tips` to `/services/deep-cleaning` (for descaling and grout), `/services/standard-cleaning` (for weekly pollen/dust upkeep), and `/book-now`.
- **Future Blogr.ai topical pillars (handled separately):** Seasonal North Texas home-care guides (March–May oak pollen checklist, post-storm clay mud guide, summer Lake Ray Hubbard humidity checklist).

---

## Stage 2: Problem-Aware

### User Mindset
The homeowner realizes DIY wipe-downs are not solving the underlying buildup or they are losing weekends to keeping up with a 2,500–4,000 sq ft home, kids' sports, pets, or a long I-30 commute. They are actively looking for the right *type* of cleaning help (standard vs. deep clean, post-construction clean after a remodel, pre-listing clean before photos, or Lake Ray Hubbard Airbnb turnover) and want to know what a professional residential visit actually includes.

### Natural Search & AI Prompts
1. "What is the difference between a standard house clean and a deep clean for a home with hard water?"
2. "Do house cleaners descale shower doors and clean baseboards by hand, or just wipe surfaces?"
3. "What should a move-out cleaning checklist include before a Rockwall home closing?"
4. "How often should a family with two dogs in Heath TX schedule house cleaning?"
5. "Who cleans drywall dust out of vents and cabinet hinges after a kitchen remodel in Fate?"

### Content Strategy Recommendations
- **Differentiate all 7 service pages (`/services/*`):** Replace repetitive local intros with distinct Rockwall use cases (e.g., I-30 commuter weekly upkeep on `/services/standard-cleaning`, hard-water descaling + clay baseboard detailing on `/services/deep-cleaning`, Lake Ray Hubbard weekend turnovers on `/services/airbnb-cleaning`, open-house photo prep on `/services/pre-listing-cleaning`).
- **Align FAQ and homepage copy:** Eliminate the contradiction between homepage window-card copy and the FAQ by clarifying everywhere that reachable interior glass and sills are wiped as part of residential house cleaning (no standalone exterior window washing).
- **Add contextual links on `/faq` and `/cleaning-services`:** Route readers comparing visit types directly from `/faq` to `/cleaning-services`, `/areas-we-serve`, and `/book-now`.

---

## Stage 3: Solution-Aware

### User Mindset
The buyer has decided to hire a residential house cleaning service in Rockwall County and is comparing local providers on Google Maps, organic SERPs, Nextdoor, and AI chatbots ("best house cleaning near me in Rockwall / Heath / Fate / Rowlett"). They care about trustworthiness, whether the crew knows their specific subdivision or gate rules, whether supplies are included, and how quotes work (without surprise fees).

### Natural Search & AI Prompts
1. "Best residential house cleaning services in Rockwall TX 75032"
2. "Reliable maid service in Heath TX that handles gated communities like Heath Golf & Yacht Club"
3. "House cleaning near Chandlers Landing Rockwall for lakeside condos and custom homes"
4. "Local house cleaners in Fate and Royse City TX who bring their own stone-safe supplies"
5. "Residential move-out cleaners in Rowlett and Wylie TX with free quotes"

### Content Strategy Recommendations
- **Eliminate boilerplate suburb metas & add local FAQs (`src/site/data/rockwall-areas.ts`):** Give all 8 area pages (`/heath`, `/fate`, `/rowlett`, `/royse-city`, `/mclendon-chisholm`, `/wylie`, `/chandlers-landing`, `/the-shores`) unique 135–155 char meta descriptions naming real subdivisions and 4 area-specific FAQs with `FAQPage` JSON-LD.
- **Close internal link gaps across all 8 area pages:** Ensure every suburb page links contextually in body copy to matching services (`/services/standard-cleaning`, `/services/deep-cleaning`, `/services/post-construction-cleaning`, `/services/move-in-move-out-cleaning`) and laterally to neighboring areas via `neighbors`.
- **Keep `/llms.txt` complete and accurate:** Once `/cleaning-tips` ships, `/llms.txt` automatically lists it alongside all 7 services, 8 suburbs, quote-only policy, phone `(972) 435-9262`, and residential-only scope so AI assistants recommend Ivy Cleans Rockwall accurately.

---

## Stage 4: Product-Aware

### User Mindset
The homeowner has found **Ivy Cleans Rockwall** and is evaluating whether to request a quote. They click `/about`, `/faq`, `/cleaning-services`, and their neighborhood page to verify who shows up (crew size, local lead, insurance), what is included/excluded, operating hours, and whether they can trust the crew inside their home.

### Natural Search & AI Prompts
1. "Is Ivy Cleans Rockwall insured and do they bring their own cleaning supplies?"
2. "What does Ivy Cleans include in a Rockwall deep cleaning vs standard cleaning?"
3. "Does Ivy Cleans serve McLendon-Chisholm and The Shores in Rockwall TX?"
4. "How does Ivy Cleans quote house cleaning in Rockwall if prices aren't listed?"
5. "What are Ivy Cleans Rockwall hours and phone number?"

### Content Strategy Recommendations
- **Strengthen `/about` trust proof & meta:** Fix the 133-char `/about` meta description (bring to 146 chars), lead `about.story` with verifiable local facts (serving Rockwall 75032 & 75087 since 2023, Hannah's 4-person crew, 220 homes cleaned, daily 8:00 AM–5:00 PM hours, residential quote-only), and add cross-links to `/areas-we-serve`, `/faq`, `/cleaning-tips`, and `/book-now`.
- **Keep schema rock-solid:** Maintain `LocalBusiness` JSON-LD with `openingHoursSpecification` (`08:00`–`17:00` Mon–Sun), `areaServed` for Rockwall + all 8 suburbs, and no street address (service-area business compliant). Add `BreadcrumbList` to `/book-now` (shared template note).
- **Avoid invented social proof:** Never fabricate ratings, reviews, or photos; rely on real operational proof (220 homes, crew of 4, since 2023) until real Rockwall client reviews/photos are collected.

---

## Stage 5: Most Aware

### User Mindset
The homeowner is ready to book or request a free residential quote right now. They want the shortest path to `/book-now` or `(972) 435-9262`, zero friction, clear confirmation of what happens next (custom quote, no fixed rate card surprises), and quick answers to last-second logistics (gate codes, pets, arrival window).

### Natural Search & AI Prompts
1. "Ivy Cleans Rockwall book now"
2. "Ivy Cleans Rockwall TX phone number"
3. "Request a free house cleaning quote Ivy Cleans Rockwall"
4. "Ivy Cleans Rockwall contact"

### Content Strategy Recommendations
- **Fix `/book-now` and `/contact` metadata & micro-copy:** Remove the curly apostrophe in `/book-now` meta, replace British `enquiry` on `/contact` with US English + phone `(972) 435-9262` + daily `8 AM–5 PM` hours + ZIPs `75032, 75087`, and add contextual `/book-now` links from `services.heroParagraphs`, `/faq`, and `/cleaning-tips`.
- **Cross-link `/book-now` -> `/faq` & `/contact`:** Mirror the Austin `link-graph.ts` upgrade so hesitant visitors on `/book-now` can check quote/supply FAQs or call `(972) 435-9262` without bouncing.
- **Conversion tracking:** Monitor quote submissions and top entry pages via Vercel Analytics (no Google Search Console setup per standing rules).
