# Unslop pass: Austin

Check script: 0 hits on `content/austin.json` sections/links and `src/site/data/austin-pages.ts`.

### `content/austin.json`

- **First 40 words:** homepage hero now leads with `Ivy Cleans provides house cleaning in Austin, TX for homes, condos, and rentals.`
- **Headings:** Austin homepage, area, and service H2s converted to sentence-case buyer questions in the Austin templates.
- **Grounding:** kept repo facts only: serving since 2024, Maria, crew of four, 340 homes, named Austin areas, Edwards Aquifer hard water, cedar and oak pollen. No prices, reviews, or street address added.
- **Slop:** curly apostrophes and quotes folded to ASCII in edited Austin copy; long sentences split; `not just` frames removed. Check script: 0 hits.

### Neon note

Production reads Neon `ContentEntry` (`kind=city`, `key=austin`) before `content/austin.json`. Title, H1, heading, and template-link changes ship with the code. The rewritten `sections` and `links` in `content/austin.json` need a Neon sync before production shows the new body copy and prose anchors.
