# Recruiting Pages Spec: Contractor and Partner SEO Pages

Nov 30, 2026 · Abdi Ali

## Summary

The site generator gains a recruiting module. Every new Ivy Cleans site gets two sets of pages that bring in people looking for cleaning work, built from researched local data.

Decisions already made by the owner:

- **Two page sets.** One for solo cleaners, one for cleaning businesses that want extra contracts.
- **Contractors only.** Every cleaner is an independent contractor. There are no employee (W-2) roles, and no page may describe one.
- **Blocked states.** No sites or recruiting pages for California, Massachusetts, New Jersey, Connecticut or Vermont.
- **Researched local data.** Pay benchmarks and state rules are researched per state and per city, the same way the generator already researches pay, and stored with a source and a date.
- **Enforced wording.** A fixed set of required statements and blocked terms is checked at build time.
- **Real coverage only.** Pages are generated only for cities Ivy Cleans serves.

## Page sets

The two sets share the data model and build checks but use different templates, URLs and markup.

|  | Solo-cleaner pages | Business-partner pages |
| --- | --- | --- |
| Audience | Individuals looking for house cleaning work | Cleaning companies and crews looking for extra contracts |
| Target searches | "house cleaning jobs in {city}", "housekeeper jobs {city}", "1099 cleaning jobs {city}", "cleaning jobs near me" | "cleaning subcontractor opportunities {city}", "residential cleaning contracts {city}", "subcontract cleaning work {metro}" |
| Granularity | One page per served city | One page per metro or county |
| URL pattern (suggested) | `/cleaning-jobs/{city-slug}-{state}/` | `/cleaning-subcontract-work/{metro-slug}-{state}/` |
| Structured data | `JobPosting` with `employmentType: CONTRACTOR`, only while an opening exists | None. Never add `JobPosting` |
| Call to action | Short mobile application | Partner intake form |

Structured data requirements for solo-cleaner pages, per [Google's job posting documentation](https://developers.google.com/search/docs/appearance/structured-data/job-posting):

- Populate `title`, `description`, `datePosted`, `validThrough`, `hiringOrganization`, `jobLocation` and `employmentType`. Add `baseSalary` using the per-job pay range.
- One opening per page. The posting must describe work that is available now.
- When an opening closes, set `validThrough` to a past date or remove the `JobPosting` block, then resubmit the URL to Google.
- Confirm the current required and recommended property list against that documentation during the build, and validate each template with Google's Rich Results Test.

## Data model

Three records feed every page: a state record, a city record, and an operations record that Ivy Cleans fills in. Field names are suggestions; match them to the generator's existing conventions.

Every researched field also stores `source_url` and `researched_on`.

### State record (one per state, researched)

| Field | Type | Notes |
| --- | --- | --- |
| `state_code` | string | Two-letter code |
| `risk_tier` | enum | `blocked`, `attorney_review`, `unemployment_risk`, `standard` |
| `classification_test` | text | Plain-language summary of the state's contractor test |
| `contractor_requirements` | text | Business registration, licence and insurance norms for a cleaning contractor |
| `pay_disclosure_rule` | text | Whether a pay range must appear in a posting |
| `sales_tax_on_cleaning` | boolean + note | Whether residential cleaning is taxed |
| `legal_reviewed_by`, `legal_reviewed_on` | string, date | Set by a person, never by research |

### City record (one per page, researched)

| Field | Type | Notes |
| --- | --- | --- |
| `city`, `state_code`, `metro`, `slug` | string |  |
| `service_zip_codes` | list | From Ivy Cleans service-area data |
| `drive_radius_miles` | number |  |
| `market_pay_per_job_low`, `market_pay_per_job_high` | money | Typical contractor rate per clean in the area |
| `market_hourly_p10`, `market_hourly_median`, `market_hourly_p90` | money | Benchmark only. Never printed as a wage |
| `hours_per_job_assumption` | number | Used to convert hourly figures to per-job figures |
| `competitor_rate_samples` | list | Rate, source, date. Numbers only, no copied text |
| `partner_rate_low`, `partner_rate_high` | money | Typical subcontract rate per clean |
| `housing_mix`, `typical_home_size_sqft`, `household_count` | text, number, number |  |
| `neighborhoods` | list |  |
| `local_content_block` | text | Unique to this page. See generation rules |
| `border_metro` | boolean | True when the metro crosses a state line |

### Operations record (one per city, entered by Ivy Cleans)

| Field | Type | Notes |
| --- | --- | --- |
| `pay_model` | enum | `per_job` or `percent_of_job` |
| `pay_per_job_low`, `pay_per_job_high`, `pay_percent` | money, money, number | What Ivy Cleans pays. This is what the page shows |
| `jobs_available_per_week` | number |  |
| `job_types` | list | Recurring, deep clean, move-out and so on |
| `opening_status` | enum | `open` or `list_only` |
| `opening_valid_through` | date | Required when status is `open` |
| `cleaner_requirements` | list | Own supplies, own transport, and so on |
| `partner_volume_per_week` | number | Cleans available to hand off |
| `partner_requirements` | list | Insurance, registered business, crew size |
| `contact_phone`, `contact_email` | string |  |

## Research step

Research runs once per state and once per city before any page renders, and extends the pay research the generator already does.

| Data | Where to look | Refresh |
| --- | --- | --- |
| Contractor classification test | State labor department, state statute | Yearly, and before entering a new state |
| Contractor registration and insurance norms | Secretary of State, state insurance guidance | Yearly |
| Pay disclosure rule | State labor department | Yearly |
| Sales tax on residential cleaning | State revenue department | Yearly |
| Hourly wage benchmark for maids and housekeeping cleaners | US Bureau of Labor Statistics wage data by metro | Quarterly |
| Per-job contractor rates and subcontract rates | Live competitor and marketplace listings | Quarterly |
| Housing mix, home size, household count | US Census | Yearly |
| Zip codes, neighborhoods, drive radius | Ivy Cleans service-area data | When coverage changes |

Rules for the research output:

- **Provenance.** Store the source URL and the date with every value. A value with no source is treated as missing.
- **Numbers only from competitors.** Most competitor listings describe employee jobs. Extract the rates and discard the wording.
- **Convert to per-job figures.** Where a source gives an hourly rate, multiply by `hours_per_job_assumption` and store both the original and the converted value.
- **Legal fields need a person.** Research fills `classification_test` and `risk_tier` as a draft. A named reviewer confirms them before the state goes live.
- **Stale data.** A page whose pay data is older than two refresh cycles is flagged for review and its pay comparison section is hidden.

## Generation rules

The state's risk tier decides which page sets are generated, and the opening status decides whether a solo-cleaner page carries job markup.

Build order for a new site:

1. Check the state against the blocklist. If blocked, stop and report.
2. Load or research the state record. Confirm the risk tier has a reviewer.
3. For each served city, research the city record.
4. Merge the operations record for that city.
5. Run the build checks.
6. Render the pages allowed by the risk tier and opening status.
7. Publish and schedule the refresh dates.

### State tiers

| Tier | States | Solo-cleaner pages | Business-partner pages |
| --- | --- | --- | --- |
| `blocked` | California, Massachusetts, New Jersey, Connecticut, Vermont | Not generated | Not generated. No site is created |
| `attorney_review` | Any state research flags as using a strict contractor test for wage law | Held until `legal_reviewed_on` is set | Generated |
| `unemployment_risk` | States using a strict test for unemployment insurance only. Known examples: Alaska, Delaware, Hawaii, Illinois, Indiana, Louisiana, Maine, Washington. List is partial | Generated | Generated |
| `standard` | All others, including Minnesota | Generated | Generated |

The blocklist is a hard-coded owner decision. Research cannot remove a state from it. Research can add a state to `attorney_review`.

### Other rules

- **Opening status.** `open` renders the page as a live opening with `JobPosting` markup and a posted date. `list_only` renders a "join our contractor list" page with no job markup.
- **Expiry.** When `opening_valid_through` passes, the page switches to `list_only` automatically and the markup is removed.
- **Missing data.** If a researched value is missing, the section that uses it is left out. No state averages or guesses as fallback. If `pay_per_job_low` or `service_zip_codes` is missing, the page is not published.
- **Border metros.** When `border_metro` is true, `service_zip_codes` may only contain zip codes in the site's own state, and the application form rejects any other zip. This keeps residents of blocked states out, for example around New York City, Philadelphia, Providence and Lake Tahoe.
- **Unique content.** Each page needs a `local_content_block` written for that city. Suggested starting thresholds: at least 150 words, and under 70% text similarity to any other recruiting page across all Ivy Cleans sites. Tune both after the first batch.
- **Served cities only.** No page for a city without service zip codes.
- **Internal links.** Each site's recruiting pages link to each other and from the site footer, so they are reachable without the sitemap.

## Wording rules

Every solo-cleaner page must describe a contractor relationship, because that is how Ivy Cleans works with its cleaners. The build fails if a required statement is missing or a blocked term appears.

### Required on every solo-cleaner page

- "Independent contractor" appears in the page title or first paragraph.
- Pay is stated per job or as a percentage of the job.
- Cleaners choose which jobs to accept and set their own availability.
- Cleaners bring their own supplies and equipment.
- Cleaners are free to work for other companies and their own clients.
- Quality is described as standards for the finished result, not as methods to follow.

### Blocked terms

Match case-insensitively on whole words, including plurals and verb forms.

| Category | Blocked |
| --- | --- |
| Employment status | employee, employer, employment, staff, hire, hiring, W-2 |
| Pay | hourly wage, wage, salary, overtime |
| Control | shift, supervisor, manager, uniform, training provided, paid training, we train |
| Provided items | supplies provided, equipment provided |
| Benefits | benefits, paid time off, PTO, sick leave |

### Exceptions

- **"Jobs"** is allowed. It is the search term and also means individual cleaning jobs.
- **"Schedule"** is allowed only in phrases where the cleaner is the one setting it, such as "set your own schedule". Block it otherwise.
- **Replacements for "hiring".** Use "now accepting cleaners" or "contractor openings".
- **Schema property names** such as `employmentType` and `hiringOrganization` are exempt. The check applies to their values and to visible text.

### Where the check runs

Page body, title tag, meta description, structured data values, application and intake forms, confirmation emails and texts, and any ad copy stored in the generator. Research output passes through the same check before it reaches a template.

## Page templates

Each template is a fixed order of sections, and every section names the fields it needs so it can be dropped when data is missing.

### Solo-cleaner page

| # | Section | Fields used | If missing |
| --- | --- | --- | --- |
| 1 | Title and H1: "House Cleaning Jobs in {city}, {state} for Independent Contractors" | `city`, `state_code` | Do not publish |
| 2 | Opening paragraph with the contractor statement and status line ("Now accepting cleaners" or "Join our contractor list") | `opening_status` | Do not publish |
| 3 | What you earn per job | `pay_model`, `pay_per_job_low`, `pay_per_job_high`, `pay_percent` | Do not publish |
| 4 | How that compares locally | `market_pay_per_job_low`, `market_pay_per_job_high` | Drop section |
| 5 | How it works: accept the jobs you want, set your availability | `jobs_available_per_week`, `job_types` | Drop the numbers, keep the text |
| 6 | What you bring | `cleaner_requirements` | Do not publish |
| 7 | Where the jobs are | `service_zip_codes`, `neighborhoods`, `drive_radius_miles` | Do not publish |
| 8 | Homes in this area | `housing_mix`, `typical_home_size_sqft` | Drop section |
| 9 | Local content block | `local_content_block` | Do not publish |
| 10 | Questions and answers | State and city records | Drop individual questions |
| 11 | Application form |  | Do not publish |

### Business-partner page

| # | Section | Fields used | If missing |
| --- | --- | --- | --- |
| 1 | Title and H1: "Residential Cleaning Subcontract Work in {metro}, {state}" | `metro`, `state_code` | Do not publish |
| 2 | Opening paragraph: who this is for |  |  |
| 3 | Work available to hand off | `partner_volume_per_week`, `job_types` | Do not publish |
| 4 | How partners are paid | `pay_model`, `partner_rate_low`, `partner_rate_high`, `sales_tax_on_cleaning` | Drop the market range, keep the pay model |
| 5 | What we require | `partner_requirements`, `contractor_requirements` | Do not publish |
| 6 | Coverage area | `service_zip_codes` across the metro | Do not publish |
| 7 | How onboarding works |  |  |
| 8 | Local content block | `local_content_block` | Do not publish |
| 9 | Questions and answers | State record | Drop individual questions |
| 10 | Partner intake form |  | Do not publish |

## Forms and follow-up messages

Each page set has its own form, and both forms route into separate lists so cleaners and partner businesses are never mixed.

|  | Solo-cleaner application | Partner intake |
| --- | --- | --- |
| Target length | Under 60 seconds on a phone | 3 to 5 minutes |
| Fields | Name, mobile number, email, home zip code, days generally available, cleaning experience, has own supplies (yes/no), has own transport (yes/no) | Business name, contact name, phone, email, business entity type, service area, crew size, cleans per week they can take on, years operating, proof of liability insurance (upload) |
| Validation | Zip code must be in the site's own state and within the drive radius | Service area must overlap `service_zip_codes` |
| Not collected | Social Security number, bank details, date of birth, ID documents | Bank details |
| On submit | Confirmation text and email, record tagged with city page and source | Confirmation email, record tagged with metro page and source |

Requirements for both:

- Form labels, help text, confirmation messages and follow-up emails pass the blocked-term check.
- Tax and payment details are collected later through a separate secure onboarding step, never on these pages.
- Each submission stores the page URL and any campaign parameters, so results can be reported per city.

## Build checks and acceptance criteria

A page publishes only when every check passes. Failures are reported per page with the field or term that caused them.

| Check | Fails when | Result |
| --- | --- | --- |
| State blocklist | State is California, Massachusetts, New Jersey, Connecticut or Vermont | No site, no pages |
| Legal review | The state's `legal_reviewed_on` is empty | Solo-cleaner pages held |
| Required fields | Any "do not publish" field in the templates is empty | Page not published |
| Provenance | A researched value has no `source_url` or `researched_on` | Value treated as missing |
| Required statements | Any required contractor statement is absent from a solo-cleaner page | Build fails |
| Blocked terms | Any blocked term appears in either page set, its metadata, forms or messages | Build fails |
| Job markup | `JobPosting` present when `opening_status` is `list_only`, present on a partner page, or missing `validThrough` | Build fails |
| Markup type | `employmentType` is anything other than `CONTRACTOR` | Build fails |
| Border metro | `border_metro` is true and a service zip code is outside the site's state | Build fails |
| Uniqueness | `local_content_block` is under the word minimum or over the similarity threshold | Page not published |
| Freshness | Pay data is older than two refresh cycles | Pay comparison hidden, page flagged |

The module is done when:

- Creating a new site in an allowed state produces both page sets for every served city and metro with no manual steps beyond the operations record.
- Creating a site in a blocked state is refused with a clear message.
- Changing `opening_status` to `list_only` removes the job markup on the next build.
- A test page seeded with each blocked term fails the build and names the term.
- Every solo-cleaner template passes Google's Rich Results Test for `JobPosting`.
- Form submissions arrive tagged by page set and city.

## Open items

These need an answer from the owner or an attorney before or during the build.

| # | Item | Owner |
| --- | --- | --- |
| 1 | List of states and cities Ivy Cleans serves today, with zip codes | Abdi |
| 2 | Pay model per city: per job, percentage of job, or both | Abdi |
| 3 | Employment attorney review of the state tiers, the wording rules and the page templates. This spec is not legal advice | Abdi, attorney |
| 4 | Complete the `unemployment_risk` state list. The examples in this spec are partial and come from a table that is a few years old | Research step, attorney |
| 5 | Who reviews legal fields for each new state and signs `legal_reviewed_by` | Abdi |
| 6 | Who owns the quarterly pay refresh and the yearly legal refresh | Abdi |
| 7 | How the generator stores area data today, so the three records map onto it | Engineer |
| 8 | Word minimum and similarity threshold for the local content block, after the first batch of pages | Engineer |
| 9 | Whether partner pages need a minimum subcontract volume before publishing | Abdi |

## Sources

Starting references for the state rules. They informed the blocklist but have not been checked by an attorney.

- [Google: job posting structured data](https://developers.google.com/search/docs/appearance/structured-data/job-posting)
- [New Jersey Department of Labor: contractor test regulations, May 2026](https://nj.gov/labor/lwdhome/press/2026/20260505_ABC.shtml)
- [Economic Policy Institute: states that have adopted the ABC test](https://www.epi.org/chart/state-misclassification-2022-table-x-states-that-have-adopted-the-abc-test-for-unemployment-insurance-eligibility-and-or-wage-and-hour-protections/)
- [Clockspot: independent contractor classification by state](https://www.clockspot.com/research/independent-contractor-classification-by-state)
