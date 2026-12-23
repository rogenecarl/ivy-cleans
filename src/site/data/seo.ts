// One deployment serves every city, so the same page answers on a city's domain and at /<key> on the operator's host.
import type { Metadata } from "next";
import domains from "@content/_domains.json";
import { cityKeyOf } from "@/server/content/interpolate";
import type { CityContent } from "@/server/content/types";

const SITE_NAME = "Ivy Cleans";
const DEFAULT_OG_IMAGE = "/images/Logo.png";

type SeoCity = Pick<CityContent, "status" | "domain">;

// a city's own domain is the one copy search engines should keep
export function cityOrigin(c: SeoCity): string | undefined {
  if (c.status !== "live" || !c.domain) return undefined;
  return `https://${c.domain}`;
}

export function absoluteUrl(c: SeoCity, path: string): string | undefined {
  const origin = cityOrigin(c);
  if (!origin) return undefined;
  if (path === "/" || path === "") return origin;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Resolve a tenant-relative href (or site asset path) against the city's canonical origin. */
export function absoluteHref(c: SeoCity, href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  const origin = cityOrigin(c);
  if (!origin) return href;
  if (href === "/") return origin;
  return `${origin}${href.startsWith("/") ? href : `/${href}`}`;
}

export function canonicalFor(c: SeoCity, path: string): Metadata {
  const canonical = absoluteUrl(c, path);
  if (!canonical) return {};
  return { alternates: { canonical } };
}

export type PageSeoInput = {
  title: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

/** Title, description, canonical, Open Graph and Twitter tags for one tenant page. */
export function pageMetadata(c: SeoCity, path: string, input: PageSeoInput): Metadata {
  const origin = cityOrigin(c);
  const url = absoluteUrl(c, path);
  const imagePath = input.image ?? DEFAULT_OG_IMAGE;
  const imageUrl = origin ? absoluteHref(c, imagePath) : undefined;
  const description = input.description;
  const ogType = input.type ?? "website";

  const metadata: Metadata = {
    title: input.title,
    ...(description ? { description } : {}),
    ...canonicalFor(c, path),
  };

  // Relative OG/Twitter URLs need metadataBase; each tenant has its own domain, so emit absolute URLs here.
  if (!origin || !url || !imageUrl) return metadata;

  metadata.metadataBase = new URL(origin);
  metadata.openGraph = {
    title: input.title,
    ...(description ? { description } : {}),
    url,
    type: ogType,
    siteName: SITE_NAME,
    locale: "en_US",
    images: [{ url: imageUrl, alt: input.imageAlt ?? SITE_NAME }],
    ...(ogType === "article" && input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    ...(ogType === "article" && input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
  };
  metadata.twitter = {
    card: input.image ? "summary_large_image" : "summary",
    title: input.title,
    ...(description ? { description } : {}),
    images: [imageUrl],
  };
  return metadata;
}

// a draft, or a live city with only its /<key> path, stays out of the index; the default city has the operator's host
export function cityRobots(c: Pick<CityContent, "city" | "status" | "domain">): Metadata {
  const indexable = c.status === "live" && (Boolean(c.domain) || cityKeyOf(c) === domains.default);
  return indexable ? {} : { robots: { index: false, follow: false } };
}
