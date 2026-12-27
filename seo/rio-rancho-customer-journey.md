# Customer Journey Content Plan: Ivy Cleans Rio Rancho

- **Brand:** Ivy Cleans Rio Rancho (`https://www.ivycleansriorancho.com`)
- **Market:** Rio Rancho, NM (ZIPs `87124`, `87144`) and nearby communities (Cabezon, Loma Colorado, Northern Meadows, Mariposa, Corrales, Bernalillo, Placitas, Albuquerque, Los Ranchos de Albuquerque)
- **Business Model:** Residential house cleaning only (no commercial, office, or janitorial). Quote-only (no fixed price list). Service-area business (no street address or map pin). Hours: 8:00 AM to 5:00 PM daily. Phone: (505) 370-3855.
- **Primary Conversion:** Free quote request at `/book-now` or phone call to `(505) 370-3855`.

---

## Stage 1: Unaware

### User mindset
Homeowners and renters in Rio Rancho and the surrounding West Mesa / Rio Grande valley are dealing with recurring household annoyances (dust returning two days after wiping, cloudy shower glass, gritty sliding-door tracks, monsoon mud in grout, or cottonwood fluff in screens) without actively thinking about hiring a residential cleaning service. They search for DIY cleaning fixes or ask AI assistants why their house stays dusty or scaled.

### Natural prompts (Search & AI chatbots)
1. "Why does white chalky crust keep coming back on my shower glass in Rio Rancho even after I use Windex?"
2. "How do I stop fine sand from packing into my sliding glass door tracks every spring in New Mexico?"
3. "My swamp cooler leaves dusty streaks near the vents and window frames. What is the safest way to clean them?"
4. "How do I clean fine desert mud out of Saltillo and porcelain tile grout without making the grout darker?"
5. "Best way to dust exposed vigas and adobe window sills in Corrales without kicking dust all over the room."

### Content strategy recommendations
- **Ship the city-specific `/cleaning-tips` guide** ("Rio Rancho Cleaning Tips for Dust, Hard Water, Pollen") with FAQPage JSON-LD answering the exact 6 high-desert homeowner questions (March-May West Mesa wind, 14-grain well water, late-winter juniper pollen / bosque cottonwood fluff, evaporative cooler streaks, August monsoon mud, and which visit solves each).
- **Future blog topics (via Blogr.ai once connected):**
  - *How to Remove 14-Grain Hard-Water Scale from Rio Rancho Shower Glass* (links to `/services/deep-cleaning` and `/book-now`).
  - *Spring West Mesa Wind Cleaning Checklist: Tracks, Blinds, and HVAC Returns* (links to `/services/standard-cleaning` and `/cabezon`, `/mariposa`).
  - *Cleaning Adobe Walls, Exposed Vigas, and Brick Floors in Corrales and Los Ranchos* (links to `/corrales` and `/los-ranchos-de-albuquerque`).
- **Conversion bridge:** End every informational section with a single practical link to the matching residential visit (never a hard sell or fake price estimate).

---

## Stage 2: Problem-Aware

### User mindset
The homeowner recognizes that DIY upkeep is taking too many weekend hours, or a trigger event just happened: they commute to Albuquerque and get home late, spring windstorms buried their blinds and sills, a remodel left drywall dust and test-water scale on new glass, or they have a move-out walkthrough or listing photos coming up. They want to understand what kind of residential cleaning visit solves their specific problem.

### Natural prompts (Search & AI chatbots)
1. "What is the difference between a standard house cleaning and a deep clean if my shower glass has hard-water buildup?"
2. "I just finished a kitchen remodel in Rio Rancho and there is fine dust in every vent and track. Do I need a regular maid service or post-construction cleaning?"
3. "We are listing our house in Loma Colorado next week. What should be cleaned before listing photos and showings?"
4. "Do house cleaners clean inside cabinets and appliances for a move-out walkthrough in Rio Rancho?"
5. "How often should you have a house cleaned in Rio Rancho during spring wind season?"

### Content strategy recommendations
- **Strengthen service-page problem/solution alignment:** Each of the 7 service pages (`/services/standard-cleaning`, `/services/deep-cleaning`, `/services/move-in-move-out-cleaning`, `/services/apartment-cleaning`, `/services/airbnb-cleaning`, `/services/post-construction-cleaning`, `/services/pre-listing-cleaning`) must lead with the exact Rio Rancho mechanism (descaler for 14-grain well water, dry-vacuuming slider tracks before wiping, top-to-bottom dusting from fans down).
- **Add contextual links from `/cleaning-tips` and `/faq`** directly into the 7 service pages and `/cleaning-services` package comparison table.
- **Future blog topics:**
  - *Standard vs. Deep Cleaning in Rio Rancho: Which First Visit Fits Your Home?*
  - *Rio Rancho Move-Out Cleaning Checklist for Renters and Home Sellers*
  - *Pre-Listing Cleaning Before Real Estate Photos in Cabezon, Loma Colorado, and Mariposa*

---

## Stage 3: Solution-Aware

### User mindset
The buyer has decided to hire a residential house cleaner in Rio Rancho (or their specific neighborhood like Cabezon, Mariposa, Corrales, or Placitas) and is comparing local options. They care about reliability, local crew familiarity with HOA rules and regional surfaces (Saltillo tile, brick floors, stucco sills, kiva hearths), whether supplies are included, and how quotes work.

### Natural prompts (Search & AI chatbots)
1. "Who are the best residential house cleaning services in Rio Rancho, NM that handle hard water and desert dust?"
2. "Looking for a local biweekly house cleaner in Cabezon or Northern Meadows who brings their own supplies."
3. "House cleaning services near Corrales or Placitas NM that know how to clean adobe homes and stone floors."
4. "Reliable Airbnb turnover cleaning near Rio Rancho and Loma Colorado with quick reset between guests."
5. "Do house cleaners in Rio Rancho give free quotes without locking you into a contract?"

### Content strategy recommendations
- **Upgrade all 9 neighborhood pages via `src/site/data/rio-rancho-areas.ts`:** Replace generic fallback meta descriptions with unique 135-155 char neighborhood snippets and add 4 local FAQs + `FAQPage` JSON-LD per area page (covering HOA parking in Cabezon, Pulte/Tres Colinas homes in Loma Colorado, swamp coolers in Northern Meadows, open-mesa wind in Mariposa, historic adobes in Corrales, brick/vigas in Bernalillo, 6,000-ft snowmelt grit in Placitas, West Mesa sand in Albuquerque, and bosque cottonwood/acequia mud in Los Ranchos).
- **Keep `/llms.txt` accurate and complete:** Once `/cleaning-tips` ships, `llms.txt` automatically surfaces it under Core pages so ChatGPT, Perplexity, and Claude cite Ivy Cleans Rio Rancho for local residential cleaning queries.
- **Keep `/areas-we-serve` and `/cleaning-services` tightly cross-linked** so comparison visitors move smoothly from neighborhood -> package -> quote.

---

## Stage 4: Product-Aware

### User mindset
The prospect has found Ivy Cleans Rio Rancho (via Google, AI search, or a neighborhood page) and is checking trust signals before requesting a quote: Who actually comes into my home? How long have you worked in Rio Rancho? Do you clean my ZIP code (87124 / 87144)? Are you residential-only? How do I get a quote?

### Natural prompts (Search & AI chatbots)
1. "Is Ivy Cleans Rio Rancho a local crew or a national franchise, and how long have they served Rio Rancho?"
2. "What areas around Rio Rancho does Ivy Cleans serve, and do they clean homes in Placitas or Corrales?"
3. "Does Ivy Cleans Rio Rancho bring their own cleaning equipment and hard-water descaler?"
4. "How do quotes work with Ivy Cleans in Rio Rancho, NM?"
5. "What are Ivy Cleans Rio Rancho's hours and phone number?"

### Content strategy recommendations
- **Ensure `/about`, `/faq`, and `/contact` are linked contextually** from body copy (currently `/about` and `/faq` have 0 contextual body inbound links, relying only on nav/footer).
- **Keep verified operational facts consistent everywhere** (site pages, JSON-LD, `/llms.txt`): serving Rio Rancho since 2023, 4-person local crew led by Sofia, 240 homes cleaned, ZIPs `87124` and `87144`, residential-only, quote-only, hours 8:00 AM to 5:00 PM daily, phone `(505) 370-3855`.
- **Fix `/about` meta description** (currently 134 chars -> 144 chars) so the SERP snippet names Sofia, serving since 2023, the 4-person crew, and the free quote CTA.

---

## Stage 5: Most Aware

### User mindset
The homeowner is ready to request a quote or call `(505) 370-3855`. They want zero friction: a clear quote form on `/book-now`, fast confirmation of availability (weekly, biweekly, monthly, or one-time), and clarity on what details to share (home size, bedroom/bath count, special surfaces, or move-out timing).

### Natural prompts (Search & AI chatbots)
1. "Book a house cleaning quote with Ivy Cleans Rio Rancho."
2. "Ivy Cleans Rio Rancho phone number and hours."
3. "Request a deep cleaning estimate from Ivy Cleans in Rio Rancho NM 87144."

### Content strategy recommendations
- **Keep `/book-now` at click depth 1** with strong contextual links from every service page, area page, `/cleaning-tips`, `/about`, and `/faq`.
- **Ensure `/book-now` renders `BreadcrumbList` JSON-LD** (currently `LD: []` on `/book-now`, the only inner/front page missing breadcrumb/structured data) and verify its form works cleanly on mobile (390px) and desktop (1366px).
- **Preserve quote-only positioning:** Never add estimated dollar figures or pricing tables; reinforce "describe your Rio Rancho home and we will send a free quote."
