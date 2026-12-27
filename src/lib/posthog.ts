import posthog from "posthog-js";

const POSTHOG_PROXY_PATH = "/ingest";
const POSTHOG_UI_HOST = "https://us.posthog.com";

export function posthogProjectKey(): string | undefined {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  return key ? key : undefined;
}

export function isAdminPath(pathname: string | null | undefined): boolean {
  return Boolean(pathname?.startsWith("/admin"));
}

export function siteHostFrom(hostname: string): string {
  return hostname.replace(/^www\./, "");
}

export function currentSiteHost(): string {
  return siteHostFrom(window.location.hostname);
}

export function posthogApiHost(): string {
  const fromEnv = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
  // First-party /ingest is the default; a set host skips the reverse proxy.
  return fromEnv || POSTHOG_PROXY_PATH;
}

export function posthogInitOptions() {
  const apiHost = posthogApiHost();
  return {
    api_host: apiHost,
    ui_host: apiHost.startsWith("/") ? POSTHOG_UI_HOST : undefined,
    person_profiles: "identified_only" as const,
    capture_pageview: false,
    capture_pageleave: true,
  };
}

export function conversionContext(): { site_host: string; page_path: string } {
  return {
    site_host: currentSiteHost(),
    page_path: window.location.pathname,
  };
}

export function captureSiteEvent(
  event: string,
  properties: Record<string, string>,
): void {
  if (!posthogProjectKey()) return;
  if (typeof window === "undefined") return;
  if (isAdminPath(window.location.pathname)) return;
  if (!posthog.__loaded) return;
  posthog.capture(event, properties);
}

export function captureFormSubmitted(
  event: "quote_form_submitted" | "contact_form_submitted",
  formType: "booking" | "contact",
): void {
  captureSiteEvent(event, { ...conversionContext(), form_type: formType });
}

export { POSTHOG_PROXY_PATH, POSTHOG_UI_HOST };
