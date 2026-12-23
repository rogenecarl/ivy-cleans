import type { CityContent } from "@/server/content/types";
import { t } from "@/server/content/interpolate";
import { areasData, type Area } from "./areas";

// our SEO copy, not the live page's (live: "Blog - Ivy Cleans" / "BLOGS Ivy Cleans news")
export const blogMeta = (c: CityContent) => ({
  title: t("House Cleaning Tips & News | Ivy Cleans {city}, {state}", c),
  description: t("Cleaning tips, guides and news from Ivy Cleans, your house cleaning service in {city}, {state}.", c),
});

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

// three area pages under a post, picked from its slug so different posts link different areas
export function postAreaLinks(c: CityContent, slug: string): Area[] {
  const areas = areasData(c).areas;
  if (areas.length === 0) return [];
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = Math.min(3, areas.length);
  return Array.from({ length: n }, (_, i) => areas[(h + i) % areas.length]);
}
