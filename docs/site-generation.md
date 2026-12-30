# How a city site is generated

A briefing for anyone (human or agent) improving the site builder: what happens from "New site" to a live city
domain, which Claude model does what, where every piece lives in the code, what we learned building Austin (Dec 2026),
and where the known weak spots are. Prompts word for word, in plain English, are in `docs/ai-prompts.md`; the prompt
source is `src/server/pipeline/stages/prompts.ts`. Read `CLAUDE.md` first for the project rules.

## 1. The flow at a glance

```
/admin/new  ─►  draft created  ─►  /admin/generate/<key>  (5 stages, one request per step)  ─►  finalize (auto)
   facts         recruiting           research ─► verify ─► front ─► suburb ─► service              site document
   + About Us    copied from                                                                        status: draft
                 the main site
                                                                                                        │
/admin/review/<key>  ◄──────────────────────────────────────────────────────────────────────────────────┘
   preview, publish checklist, per-stage regenerate, suburbs editor
        │
        ▼
 domain (Porkbun ─► Vercel ─► DNS) ─► routing list ─► Publish (domain typed in) ─► status: live
```

## 2. What the operator does

| Step | Screen | Notes |
|---|---|---|
| 1 | **New site** (`/admin/new`) | City, state, phone, street address or the service-area-business toggle (no street). Optional ZIP codes (Census suggestions within 40 miles) and About Us facts. Blocked states (CA, MA, NJ, CT, VT) are refused here because of the recruiting rules. |
| 2 | **Build page** (`/admin/generate/<key>`) | Keep the tab open, about 30-40 minutes for 10 areas. The browser drives the build one step per request; a refresh or Resume continues from the last finished step and never pays twice. |
| 3 | **Review** (`/admin/review/<key>`) | Preview (only for a signed-in operator), publish checklist, regenerate a stage, edit the area list. |
| 4 | Domain | Buy at Porkbun; Vercel: `www.<domain>` = Production, bare domain 308 to www; Porkbun DNS: A `@` and CNAME `www` exactly as Vercel shows (delete Porkbun's parking records first). |
| 5 | Routing | Until Global Config is set up, the city key goes in `content/_cities.json` (draft preview) and both hosts in `content/_domains.json`, then a release. See section 8. |
| 6 | **Publish** | Type `www.<domain>` in the Domain box. Runs the quality and duplication checks, then the city goes live. |

## 3. Claude in the pipeline

All model calls go through one seam, `src/server/pipeline/model.ts` (`ModelClient`). `STUB_MODEL=1` swaps in canned
fixtures (`tests/fixtures/stub-pipeline.json`); tests and local runs use it, production never does.

| Role | Model (`MODELS` in `model.ts`) | Used for |
|---|---|---|
| research | `claude-sonnet-5` | web-search passes and organising the findings into JSON |
| check | `claude-haiku-5-5` | fact check against source quotes |
| writing | `claude-opus-5-5`, effort `high` | front page, area pages, service sections |

- Research uses the **basic** web search tool, `web_search_20250305`, on purpose: its answers carry citations. The
  dynamic-filtering versions (`web_search_20260209`, `20260318`) return the same text with no citations, which left
  every fact unsourced (Austin's first build: 0 areas). Pinned by a test (`RESEARCH_SEARCH_TOOL`).
- Search budgets per pass (`SEARCH_BUDGET`): metro 4, areas 3, each area 3.
- Structured output: every JSON answer is validated by a Zod schema in `src/server/pipeline/schemas.ts`. No
  `.min()/.max()/.length()` there: the structured-output API rejects them.
- Writing calls cache the system prompt and use server-side refusal fallbacks.

## 4. The five stages

Stages and the sections ("slots") each writes are defined in `src/server/content/slots.ts`; execution is in
`src/server/pipeline/stages/run.ts`. **One model call per server request**: Vercel stops a request at 800 s
(`maxDuration` on the generate and review pages), so the browser walks the steps.

### Stage 1: research (`stages/research-steps.ts`)

The step list grows as it goes:

1. `metro`: the city as a whole (climate, housing stock, conditions). Web search.
2. `areas`: which areas the business serves. Web search.
3. `area-list`: one structured call turning the areas pass into a list of names (at most `MAX_AREAS` = 10).
4. `area:<slug>`: one web-search pass per area (subdivisions, housing, local conditions, neighbours).
5. `structure:<slug>`: one call per area turning that area's findings into its suburb object (subdivisions, housing,
   conditions), so housing stays on that area.
6. `structure`: one city-wide call for metro conditions, ZIPs and keywords, then the per-area objects are merged.
   A draft that already finished the old one-shot `structure` step is left as it is.

Each search pass returns text plus sources (URL, title, short cited quotes) via `citationsToResult()` in `model.ts`.
`toResearchAndClaims()` (`src/server/pipeline/claims.ts`) keeps only items that cite a real source and turns each into
a **claim** (`area`, `subdivision`, `housing`, `condition`, `zip`).

Safety stops (both raise a clear error and leave the step to be re-run):
- a search pass that comes back with **zero sources** is not saved;
- organising that ends with **zero areas** does not complete research.

Then the **uniqueness gate** (`stages/research.ts`): each area scores `subdivisions + copy-safe conditions + 2 if it
has housing text`. 8 or more builds a page, 4-7 is thin, under 4 (or zero subdivisions) gets no page, because it
would read as a copy of its siblings. Slugs are normalised and reserved/colliding slugs dropped
(`normalizeResearchSlugs`, `reservedSlugs`).

### Stage 2: verify / fact check (`stages/verify.ts`)

One item (an area, or `_city`) per request:
- **Code checks first:** ZIPs against the Census ZIP list (state and within 40 miles); areas and subdivisions
  geocoded (Nominatim, one request per second) and refused if in another state or over 40 miles away
  (`src/server/pipeline/geo.ts`).
- **Haiku** judges the rest: each claim against the quoted lines of its sources (`FACT_CHECK_SYSTEM`,
  `buildFactCheckPrompt`). Verdicts: supported, contradicted, unclear.

Claim statuses: `confirmed` (used), `wrong` (dropped), `unconfirmed` (**left out automatically**; the build page
lists them under "N facts left out", with **Put back** while their page is not written yet), `unchecked` (conditions
never printed). Writers only see accepted claims (`researchFromClaims`), and a post-write scan refuses copy that names
a place that was not accepted (`blockedNames`).

### Stage 3: front (`buildFrontPrompt`, Opus)
Hero paragraphs, service intro, five service cards.

### Stage 4: suburb, one call per area (`buildSuburbPrompt`, Opus)
Three sections per area: `suburb.<slug>.intro|homes|local`. `isWritableArea()` (one definition in `slots.ts`) decides
which areas get one. The same call also writes `areaSeo.<slug>` (title, H1, meta, neighbor links, four FAQs).

The homepage video is not model-written. Non-Minneapolis cities render a click-to-play preview of YouTube
`OBgUjubbP88` and emit `VideoObject` JSON-LD. Minneapolis keeps the clone iframe.

### Stage 5: service (`buildServiceLocalPrompt`, Opus)
`service.<slug>.local` for each slug in `SERVICE_LOCAL_SLUGS`.

### Finalize, review, publish (`src/server/content/drafts.ts`)
- Finalize runs automatically after the last stage: validated document (`status: draft`), city added to the city index.
- Publish refuses facts still unchecked, runs `quality.ts` (entity counts, operator facts used, `BANNED_PHRASES`) and
  `similarity.ts` (verbatim runs of 60+ characters across cities, 5-word shingle similarity between cities and between
  sibling areas), records the domain, sets `status: live`, retires the draft.

## 5. Where everything lives

| Piece | Path |
|---|---|
| Admin screens | `src/app/admin/(console)/new/`, `generate/[key]/` (`stage-runner.tsx`, `left-out-panel.tsx`), `review/[key]/` |
| Screen logic (no Next, testable) | `src/server/pipeline/admin-logic/` (`create.ts`, `run.ts`, `review.ts`, `sites.ts`, `checklist.ts`) |
| Stage execution | `src/server/pipeline/stages/run.ts`, `research-steps.ts`, `research.ts`, `verify.ts` |
| Prompts (source) | `src/server/pipeline/stages/prompts.ts` |
| Prompts (plain English) | `docs/ai-prompts.md` |
| Model seam, models, web search | `src/server/pipeline/model.ts` |
| Output schemas | `src/server/pipeline/schemas.ts` |
| Claims, sources | `src/server/pipeline/claims.ts`, `sources.ts` |
| Map and ZIP checks | `src/server/pipeline/geo.ts` |
| Facts derived in code (phone, state) | `src/server/pipeline/facts.ts` |
| Stage slots | `src/server/content/slots.ts` |
| Drafts, finalize, publish | `src/server/content/drafts.ts` |
| Storage (DB rows over `content/` files) | `src/server/content/entries.ts`, `db-store.ts` |
| Quality and duplication | `src/server/content/quality.ts`, `similarity.ts` |
| Routing (host to city) | `src/server/content/resolve-rewrite.ts`, `src/proxy.ts` |
| Domain provisioning (not yet used live) | `src/server/pipeline/provision.ts` |
| Evals for prompt changes | `evals/run.mjs`, fixtures `evals/fixtures/` (houston-tx, houston-ops, miami-fl) |
| Tests | `tests/unit/pipeline/` (stub model; `stub-pipeline-unconfirmed.json` has one unconfirmed fact) |

## 6. Rules an improvement must keep

- One model call per request; nothing may take longer than 800 s.
- A pass, stage or area must be resumable and idempotent: a finished step costs nothing when repeated.
- Only sourced, accepted claims reach the writers. Never let the writers invent a place.
- A prompt section with an empty body invites invention: omit the whole section when empty.
- Operator notes go in as data (`notesBlock()`), never as instructions.
- `isWritableArea()` has one definition; every call site must agree or a city can never finalize.
- Any prompt change: update `docs/ai-prompts.md` in the same change and run `npx tsx evals/run.mjs` before merging.
- Tests run with `STUB_MODEL=1`; real-model runs cost money (`node scripts/ops/generate-city.mjs`).

## 7. What Austin taught us (Dec 2026)

| Issue | What happened | Fixed |
|---|---|---|
| No citations | Dynamic-filtering web search returned no citations; every fact dropped; 0 areas; the build still wrote a site with no area pages. | Basic web search; stops on zero sources and zero areas. |
| Time limit | Organising 10 areas (150,000 chars, 183 sources) took 331 s; Vercel stopped it at 300 s. | `maxDuration` 800 (Vercel Pro ceiling). |
| 48 questions | The fact check paused the build for a Keep/Drop on every unconfirmed fact. | Left out automatically; collapsible list with Put back. |
| Preview 404 | The proxy cannot read the database; Global Config is not set up; the city was not in `_cities.json`. | Added to `_cities.json` by hand. |

Austin's result: 10 areas researched, 183 sources, 182 facts checked (133 confirmed), 9 area pages (Mueller cut by
the uniqueness gate after its facts were left out), 7 ZIP codes, 0 keywords.

## 8. Known weak spots, worth improving

1. **Too many unconfirmed facts (about 1 in 4).** The fact check reads only the short quotes the search returns; a name
   missing from the quote counts as unconfirmed even when the page names it. Idea: give the check more of each source
   (web fetch of the cited page, or longer quotes), or confirm subdivisions with the geocoder alone.
2. **Few ZIP codes, no keywords.** Austin kept 7 ZIPs for 10 areas and 0 search phrases, probably because they had no
   cited source and were dropped. Idea: derive ZIPs from the Census list by geography instead of from research;
   treat keywords as uncited by design.
3. **Organising runs close to the limit.** 331 s for 10 areas; a 15-area city could pass 800 s. Idea: organise one
   area per request (`structure:<slug>`), then merge.
4. **Routing needs a code change per city** until Global Config is set up (`GLOBAL_CONFIG`, `VERCEL_TOKEN`,
   `GLOBAL_CONFIG_ID`, maybe `VERCEL_TEAM_ID`); the code already writes city keys at finalize and hosts at publish.
5. **Put back only before the page is written.** Rewriting one area page after a put-back is not built (it races the
   running build, and after finalize the draft is no longer read).
6. **Old progress lines.** Builds logged before the auto-leave-out change still show "N need your decision".
7. **About Us facts appear verbatim on the front page** ("since 2024, Maria, crew of four, 340 homes"). Test values
   typed into the New site form go live; consider flagging them on Review.
8. **Domain provisioning** (Porkbun, Vercel, Global Config in one click at publish) is built but never run against
   live accounts; Porkbun API keys are missing.

## 9. How to try a change safely

1. Branch from `dev` (`feat/<topic>`), never `main`.
2. Unit tests with the stub model: `pnpm test:unit`; add a fixture under `tests/fixtures/` for a new case.
3. Prompt change: `npx tsx evals/run.mjs --dry-run` for the plan and cost, then a real run, and update `docs/ai-prompts.md`.
4. Watch a local build in the browser: `STUB_MODEL=1 STUB_FIXTURE=tests/fixtures/stub-pipeline-unconfirmed.json pnpm dev -p 3006`,
   create a draft, open `/admin/generate/<key>`.
5. `pnpm lint`, `pnpm build`, `pnpm check:duplication`, `pnpm check:links` before merging to `dev`.
