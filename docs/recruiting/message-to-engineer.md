Subject: New module for the site generator: recruiting pages

Hi,

I want to add a recruiting module to our site generator. Every time we create a new Ivy Cleans site, it should also create two sets of pages that bring in people looking for cleaning work:

1. Pages for solo cleaners, one per city we serve.
2. Pages for cleaning businesses that want extra contracts, one per metro.

The attached spec (recruiting-pages-spec.md) covers the page sets, the data fields, the research step, the build checks and what "done" looks like.

Three things are fixed and not up for change:

- All cleaners are independent contractors. The wording rules in the spec are a hard build check, including the blocked-terms list.
- We do not build sites or recruiting pages for California, Massachusetts, New Jersey, Connecticut or Vermont.
- Solo-cleaner pages only carry job-posting markup while we have a real opening in that city.

Everything else is a starting point. Field names, URL patterns, the word minimum and the similarity threshold are suggestions, so adjust them to fit how the generator already works.

What I need from you:

- Read the spec and send me your questions.
- Tell me how the generator stores area data today, so we can map the three records onto it (open item 7).
- Give me a rough estimate and a suggested build order.

I will send you our served states, cities and zip codes, plus the pay model for each city (open items 1 and 2). An employment attorney still needs to review the state rules and wording, so treat those sections as subject to small changes.

Thanks,
Abdi
