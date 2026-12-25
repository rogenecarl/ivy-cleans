import { headers } from 'next/headers'
import { getCity, resolveCityKey } from '@/server/content/store'
import { loadRouting } from '@/server/content/resolve-rewrite'
import { listPosts } from '@/server/blog/store'
import { llmsTxt } from '@/site/data/llms'

// Same host -> city rule as robots.txt and sitemap.xml. The proxy skips paths with a dot, so this route
// reads the Host header itself. headers() opts the route out of caching.
export const dynamic = 'force-dynamic'

export async function GET() {
  const host = (await headers()).get('host') ?? ''
  const { domains } = await loadRouting()
  const key = resolveCityKey(host, domains)

  try {
    const city = await getCity(key)
    let posts: { slug: string; title: string }[] = []
    try {
      posts = (await listPosts(key)).map((p) => ({ slug: p.slug, title: p.title }))
    } catch {
      // store unreachable: the city brief still answers
    }
    return new Response(llmsTxt(city, posts), {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=0, must-revalidate',
      },
    })
  } catch {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  }
}
