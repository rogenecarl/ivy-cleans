import { headers } from 'next/headers'
import { getCity, resolveCityKey } from '@/server/content/store'
import { loadRouting } from '@/server/content/resolve-rewrite'
import { llmsTxt } from '@/site/data/llms'

// Same host -> city rule as robots.txt and sitemap.xml. The proxy skips paths with a dot, so this route
// reads the Host header itself.
export const dynamic = 'force-dynamic'

export async function GET() {
  const host = (await headers()).get('host') ?? ''
  const { domains } = await loadRouting()
  const key = resolveCityKey(host, domains)

  try {
    const city = await getCity(key)
    return new Response(llmsTxt(city), {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=0, must-revalidate',
      },
    })
  } catch {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }
}
