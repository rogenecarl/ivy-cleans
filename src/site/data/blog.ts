import type { CityContent } from "@/server/content/types";
import { cityHref, t } from "@/server/content/interpolate";
import { areasData, type Area } from "./areas";
import { austinBlogMeta, isAustin } from "./austin-pages";

// our SEO copy, not the live page's (live: "Blog - Ivy Cleans" / "BLOGS Ivy Cleans news")
export const blogMeta = (c: CityContent) =>
  isAustin(c)
    ? austinBlogMeta()
    : {
        title: t("House Cleaning Tips in {city}, {state} | Ivy Cleans", c),
        description: t(
          "House cleaning tips, local guides, and news from Ivy Cleans in {city}, {state}. Read practical advice, then book the visit that fits your home.",
          c,
        ),
        h1: t("House Cleaning Tips in {city}, {state}", c),
      };

export const BLOG_PAGE_SIZE = 9;

export function blogPageCount(postCount: number): number {
  return Math.max(1, Math.ceil(postCount / BLOG_PAGE_SIZE));
}

/** Clamp `?page=` to a real page. Missing, non-integer, or out of range becomes page 1 or the last page. */
export function blogPageNumber(raw: string | string[] | undefined, pages: number): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const requested = Number(value ?? "1");
  return Number.isInteger(requested) ? Math.min(Math.max(requested, 1), pages) : 1;
}

/** Page 1 stays `/blog`; later pages self-canonicalise so older posts remain crawlable. */
export function blogCanonicalPath(page: number): string {
  return page >= 2 ? `/blog?page=${page}` : "/blog";
}

export type BlogCard = {
  title: string;
  href: string;
  excerpt: string;
  date: string;
  comments: string;
  category?: string;
  author?: string;
  thumb?: { src: string; width: number; height: number; alt: string; external?: true };
};

export type PostMoneyLink = { label: string; href: string }

function relatedService(slug: string): { label: string; path: string } {
  if (/move/.test(slug)) return { label: "move-out cleaning", path: "/services/move-in-move-out-cleaning" }
  if (/airbnb|turnover|rental/.test(slug)) return { label: "Airbnb cleaning", path: "/services/airbnb-cleaning" }
  if (/construct|renovat/.test(slug)) return { label: "post-construction cleaning", path: "/services/post-construction-cleaning" }
  if (/list|real-estate|showing/.test(slug)) return { label: "pre-listing cleaning", path: "/services/pre-listing-cleaning" }
  if (/apartment|condo/.test(slug)) return { label: "apartment cleaning", path: "/services/apartment-cleaning" }
  if (/deep|mildew|grout|hard-water|bathroom|tile/.test(slug)) return { label: "deep cleaning", path: "/services/deep-cleaning" }
  return { label: "standard cleaning", path: "/services/standard-cleaning" }
}

/** Template CTAs under a post: booking and the matching money page, never a generic homepage link. */
export function postMoneyLinks(c: CityContent, slug: string): PostMoneyLink[] {
  const related = relatedService(slug)
  return [
    { label: `Book ${related.label}`, href: cityHref(c, "/book-now") },
    { label: `See ${related.label} in ${c.city}`, href: cityHref(c, related.path) },
    { label: "Compare house cleaning services", href: cityHref(c, "/cleaning-services") },
  ]
}

// three area pages under a post, picked from its slug so different posts link different areas
export function postAreaLinks(c: CityContent, slug: string): Area[] {
  const areas = areasData(c).areas;
  if (areas.length === 0) return [];
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = Math.min(3, areas.length);
  return Array.from({ length: n }, (_, i) => areas[(h + i) % areas.length]);
}
