// Retired WordPress posts answer 410 from the proxy: a page cannot set that status, and both /slug and /slug/ must
// die without a hop through /blog. TARGETS replacements stay on the slug page as 308s.
import { isRetiredLegacyPost } from '@/site/data/legacy-urls'

/** True when an internal /<city>/<slug> path is a deleted WordPress post with no replacement. */
export function isRetiredLegacyPath(pathname: string, cityKeys: readonly string[]): boolean {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean)
  return parts.length === 2 && cityKeys.includes(parts[0]) && isRetiredLegacyPost(parts[1])
}
