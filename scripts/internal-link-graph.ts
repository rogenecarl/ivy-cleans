// Builds the contextual (body-only) link graph for one city. Invoked by scripts/internal-link-graph.mjs.
import { getCity } from '../src/server/content/store'
import { contextualLinkGraph } from '../src/site/data/contextual-links'

async function main() {
  const key = process.env.CITY ?? 'austin'
  const city = await getCity(key)
  const graph = contextualLinkGraph(city)
  process.stdout.write(`${JSON.stringify({ generatedAt: new Date().toISOString(), ...graph }, null, 2)}\n`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
