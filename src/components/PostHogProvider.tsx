"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import {
  captureSiteEvent,
  conversionContext,
  currentSiteHost,
  isAdminPath,
  posthogInitOptions,
  posthogProjectKey,
} from "@/lib/posthog";

function ensurePostHog(): boolean {
  const key = posthogProjectKey();
  if (!key) return false;
  if (typeof window === "undefined") return false;
  if (isAdminPath(window.location.pathname)) return false;
  if (!posthog.__loaded) {
    posthog.init(key, posthogInitOptions());
    posthog.register({ site_host: currentSiteHost() });
  }
  return posthog.__loaded;
}

function onDocumentClick(event: MouseEvent) {
  if (!ensurePostHog()) return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest("a");
  if (!anchor) return;
  const href = anchor.getAttribute("href") ?? "";
  const context = conversionContext();
  if (href.startsWith("tel:")) {
    captureSiteEvent("phone_click", { phone_href: href, ...context });
    return;
  }
  if (href.includes("/book-now")) {
    captureSiteEvent("book_now_click", { target_href: href, ...context });
  }
}

export default function PostHogProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = posthogProjectKey();

  useEffect(() => {
    if (!key || isAdminPath(pathname)) return;
    ensurePostHog();
  }, [key, pathname]);

  useEffect(() => {
    if (!key || isAdminPath(pathname)) return;
    if (!ensurePostHog()) return;
    const query = searchParams.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    posthog.capture("$pageview", {
      $current_url: `${window.location.origin}${path ?? ""}`,
    });
  }, [key, pathname, searchParams]);

  useEffect(() => {
    if (!key) return;
    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [key]);

  return null;
}
