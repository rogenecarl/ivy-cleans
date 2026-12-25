# Austin internal links report

Run: 2026-12-25 | Graph: `scripts/internal-link-graph.mjs` | Contextual body links only (nav and footer excluded).

Money pages: `/cleaning-services`, `/book-now`, and the seven `/services/*` pages.

| Target | Before (contextual) | After | Click depth |
| --- | --- | --- | --- |
| `/cleaning-services` | 3 | 12 | 1 |
| `/book-now` | 21 | 21 | 1 |
| `/services/standard-cleaning` | 11 | 11 | 1 |
| `/services/deep-cleaning` | 11 | 11 | 1 |
| `/services/move-in-move-out-cleaning` | 5 | 5 | 1 |
| `/services/apartment-cleaning` | 2 | 11 | 1 |
| `/services/airbnb-cleaning` | 2 | 11 | 1 |
| `/services/post-construction-cleaning` | 9 | 9 | 1 |
| `/services/pre-listing-cleaning` | 3 | 3 | 1 |

## What changed

- Homepage hero now links `house cleaning in Austin, TX` to `/cleaning-services` and `Request a house cleaning quote` to `/book-now`.
- Homepage intro links apartment and Airbnb turnover cleaning.
- Each Austin area page now links apartment cleaning, Airbnb cleaning, and the packages hub with unique 3-7 word anchors, plus a unique quote anchor in the intro.
- Austin service pages now use service-specific area anchors such as `Standard Cleaning in Round Rock` instead of repeating the bare area name.
- Austin nearby-area anchors name the source and neighbor instead of repeating the bare area name.

## Remaining notes

- `/` has 0 contextual inbound links because it is the homepage.
- `/faq`, `/blog`, `/about`, `/areas-we-serve`, and `/privacy-policy` are reached from sitewide nav. They are not money pages.
- `/contact` has 2 contextual inbound links (`/about`, `/faq`). Nav also reaches it. It is not a money page.
- Repeated conversion controls still reuse `Set an appointment` on booking buttons. New prose anchors stay unique and no prose anchor repeats more than 3 times.
- Austin recruiting nearby and subcontract anchors now name the source area, so those labels stay unique.
- Breadcrumbs and BreadcrumbList JSON-LD already follow Home > Services > service and Home > Service Areas > area. No hierarchy change.

Orphan money pages after the edit: none.
