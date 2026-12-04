# Recruiting pages: engineering response

Dec 1, 2026 · reply to `recruiting-pages-spec.md` (Abdi, Nov 30, 2026)

Status (Dec 3, 2026): Build 1 built on branch `feat/recruiting` (pages, forms, Applications console, settings, wording and blocked-state checks, Minneapolis local text). Waiting on Abdi's pay and opening details before it is switched on.

## How the spec maps onto the generator (open item 7)

| Spec asks for | What exists today | Work needed |
| --- | --- | --- |
| One solo-cleaner page per served city | Each site has researched area pages (Minneapolis 24, Orlando 14) with housing, neighborhoods and ZIPs, stored as `research.suburbs` in the city document | Reuse that research; job pages sit beside the area pages |
| One partner page per metro | One site is one metro (`CityContent`, one per domain) | One partner page per site |
| State record | Nothing; state code is derived in `src/server/pipeline/facts.ts` | New record, one per state, researched plus a human legal review |
| City record | `research.suburbs[]` (name, slug, subdivisions, housing, conditions, all with sources) and `research.zips` | Add pay benchmarks per area |
| Operations record | `ops` on the city document (`MarketOps`: phone, address, About facts, photos, reviews), edited in Sites → Settings | Add a recruiting block: pay model, pay range, opening status and date, requirements, partner volume |
| Research step | `research` stage: Sonnet web search, one step per request, every fact sourced | New: pay research (BLS wage data, competitor rates) and state contractor rules |
| Blocked states | Nothing | Refuse site creation in CA, MA, NJ, CT, VT |
| Wording build check | `src/server/content/quality.ts` (`BANNED_PHRASES`) runs at publish | Extend with the blocked-terms list and the required statements |
| JobPosting markup | `src/site/data/structured-data.ts` renders LocalBusiness and Service JSON-LD | Add JobPosting, only while `opening_status` is `open` |
| Forms | Booking and contact forms save a `Lead` first, then email the 4 recipients (`src/server/leads/`) | Two new forms kept apart from customer leads; insurance upload via Backblaze like photos |

## Findings to raise

1. The spec says research "extends the pay research the generator already does". The generator does not research pay today, so pay research is new work.
2. Customer pages already use blocked words. The front page (client's verbatim copy, `src/site/data/home.ts`) says "Highly-Trained and Professional Staff" and "Our cleaning staff ... is highly trained"; the About page says "the people who clean your home are our own crew". These contradict the contractor model the recruiting pages state. Worth the attorney's review alongside the recruiting wording.
3. Confirmation texts need an SMS provider (new monthly cost). Today only email (Resend) is wired.
4. The spec does not say who receives cleaner applications and partner requests.

## Questions for Abdi

1. "Served city": does every area page get a job page (24 for Minneapolis, 14 for Orlando), or only larger cities?
2. Pay: one pay range per site, or per area?
3. Start with email confirmations only, and add texts later?
4. Who receives cleaner applications and partner requests, and should they get their own list in the console?
5. Should the attorney also review the customer pages' "staff" and "our own crew" wording?

## Meeting notes (Dec 1, 2026)

Decided:

- Works like the PeakTransport driver applications: a short public form saves an application, the operators get an email, and the console lists them.
- Applications live in the same console (`/admin`) as their own section, "Applications", next to Leads. Never mixed with customer leads.
- The list is broken down by where each application came from: site, state and city (for example Minnesota, Minneapolis, Edina).
- Wording: call them cleaning contractors or cleaning providers, not jobs.

What PeakTransport has that we follow (`peaktransport/`): `DriverApplication` table (short screening form, `status` default `pending`), a notification email on submit that never blocks the save, and an admin page with a status filter, a search on name / email / city, and a detail panel. Its full `Application` form (SSN, date of birth, licence, signatures) is onboarding, which the recruiting spec keeps off these pages. Its admin actions have no auth check; ours keep `requireSession()` / `requireAdmin()` on every action.

New question from the meeting:

- "Not jobs": the spec's titles and target searches use "cleaning jobs" ("House Cleaning Jobs in {city}"), and the spec allows the word. Does "not jobs" mean the page headings and form should say "contractor" / "provider" while the page still targets the "cleaning jobs" searches, or should "jobs" disappear entirely? Dropping it from titles costs most of the search traffic the solo-cleaner pages are for.

Answered by Abdi (Dec 3, 2026):

- Use the term "jobs" (page titles and URLs keep "cleaning jobs").
- The link on every site reads "Become a Cleaning Provider".
- No SMS: notifications are email only (owner, Dec 3, 2026).

Placement (owner approved Dec 3, 2026):

- Top menu: a plain text link "Become a Cleaning Provider" as the last item, desktop and mobile menu. Not a button: "Book Now" stays the only button.
- Footer: the same link in the links column, on every page.
- Area pages: one line near the bottom, "Looking for cleaning work in {area}? Become a Cleaning Provider", linking to that area's job page.
- Front page: no recruiting section; it stays focused on customer bookings.

## Suggested build order and estimate

| # | Step | Estimate |
| --- | --- | --- |
| 1 | Guardrails: blocked states at site creation, wording checker (blocked terms, required statements, exceptions), JobPosting rules, with tests | ~2 days |
| 2 | Recruiting settings in the console: pay model and range, opening status and date, requirements, legal reviewer fields | ~2 days |
| 3 | Both page templates, routes, footer and cross links, JobPosting markup, sitemap | ~3 days |
| 4 | Both forms: storage separate from customer leads, ZIP validation, emails, console list, insurance upload | ~3-4 days |
| 5 | Pilot on Orlando and Minneapolis with pay entered by hand; Abdi and attorney review real pages | ~2 days |
| 6 | Automated research: state rules, BLS and competitor pay, per-page local content, similarity check | ~4-5 days |

Total roughly 3 to 4 weeks. The pilot (step 5) is reviewable after about 2 weeks, before spending on research automation.

Before building: a written design (`docs/superpowers/specs/`) and a plan, per the project's usual process.

## New sites (Dec 4, 2026)

- Every new site starts with the main site's recruiting settings (pay, opening, requirements), copied at creation.
- The job page and partner page local paragraphs are assembled from the city's research when no hand-written text exists (no model call). Hand-written text, as on Minneapolis and Orlando, wins.
- A model-written version is a later option (needs a prompt eval run).
