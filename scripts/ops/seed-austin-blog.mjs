// Upserts the four Wave 2 Austin buyer-intent posts into BlogPost.
// Posts live in Neon, the same store the webhook writes. Re-running replaces
// the same (cityKey, externalId) rows and leaves every other city untouched.
//
//   node --env-file=.env scripts/ops/seed-austin-blog.mjs
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setDefaultResultOrder } from 'node:dns'
import { setDefaultAutoSelectFamily } from 'node:net'
import pg from 'pg'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const DIR = join(ROOT, 'content/blog/austin')

if (process.env.DB_DISABLE_HAPPY_EYEBALLS === '1') {
  setDefaultAutoSelectFamily(false)
  setDefaultResultOrder('ipv4first')
}

function plainText(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function excerptOf(html) {
  const first = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(html)
  const text = plainText(first ? first[1] : html)
  if (text.length <= 160) return text
  const cut = text.slice(0, 160)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 80))}…`
}

function loadPosts() {
  return readdirSync(DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(join(DIR, name), 'utf8')))
}

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is unset')
  process.exit(1)
}

const posts = loadPosts()
if (posts.length !== 4) {
  console.error(`expected 4 Austin posts, found ${posts.length}`)
  process.exit(1)
}

const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 15_000 })
await client.connect()

try {
  for (const post of posts) {
    if (post.cityKey !== 'austin') throw new Error(`refusing cityKey ${post.cityKey}`)
    const html = post.html
    const text = plainText(html)
    const excerpt = excerptOf(html)
    const publishedAt = new Date(post.publishedAt)
    const clash = await client.query(
      'SELECT "externalId" FROM "BlogPost" WHERE "cityKey" = $1 AND slug = $2',
      ['austin', post.slug],
    )
    if (clash.rows[0] && clash.rows[0].externalId !== post.externalId) {
      throw new Error(`slug ${post.slug} is already used by ${clash.rows[0].externalId}`)
    }
    await client.query(
      `INSERT INTO "BlogPost" (
         id, "cityKey", "externalId", slug, title, html, text, excerpt,
         "metaTitle", "metaDescription", "imageUrl", "imageAlt",
         categories, tags, "publishedAt", "createdAt", "updatedAt"
       ) VALUES (
         gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7,
         $8, $9, NULL, NULL,
         $10, $11, $12, NOW(), NOW()
       )
       ON CONFLICT ("cityKey", "externalId") DO UPDATE SET
         slug = EXCLUDED.slug,
         title = EXCLUDED.title,
         html = EXCLUDED.html,
         text = EXCLUDED.text,
         excerpt = EXCLUDED.excerpt,
         "metaTitle" = EXCLUDED."metaTitle",
         "metaDescription" = EXCLUDED."metaDescription",
         categories = EXCLUDED.categories,
         tags = EXCLUDED.tags,
         "publishedAt" = EXCLUDED."publishedAt",
         "updatedAt" = NOW()`,
      [
        'austin',
        post.externalId,
        post.slug,
        post.title,
        html,
        text,
        excerpt,
        post.metaTitle,
        post.metaDescription,
        post.categories,
        post.tags,
        publishedAt,
      ],
    )
    console.log(`upserted austin/${post.slug}`)
  }
} finally {
  await client.end()
}
