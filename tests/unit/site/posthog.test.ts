import { describe, expect, it } from "vitest";
import {
  isAdminPath,
  posthogApiHost,
  posthogInitOptions,
  posthogProjectKey,
  siteHostFrom,
} from "@/lib/posthog";

describe("posthog helpers", () => {
  it("treats a blank project key as unset", () => {
    const prior = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    process.env.NEXT_PUBLIC_POSTHOG_KEY = "  ";
    expect(posthogProjectKey()).toBeUndefined();
    if (prior === undefined) delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    else process.env.NEXT_PUBLIC_POSTHOG_KEY = prior;
  });

  it("skips admin paths and strips a leading www from the site host", () => {
    expect(isAdminPath("/admin")).toBe(true);
    expect(isAdminPath("/admin/leads")).toBe(true);
    expect(isAdminPath("/contact")).toBe(false);
    expect(isAdminPath("/minneapolis/admin")).toBe(false);
    expect(siteHostFrom("www.ivycleans.com")).toBe("ivycleans.com");
    expect(siteHostFrom("ivycleanshouston.com")).toBe("ivycleanshouston.com");
  });

  it("defaults api_host to the first-party /ingest proxy", () => {
    const prior = process.env.NEXT_PUBLIC_POSTHOG_HOST;
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    expect(posthogApiHost()).toBe("/ingest");
    expect(posthogInitOptions()).toMatchObject({
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: false,
      capture_pageleave: true,
    });
    process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://us.i.posthog.com";
    expect(posthogApiHost()).toBe("https://us.i.posthog.com");
    if (prior === undefined) delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
    else process.env.NEXT_PUBLIC_POSTHOG_HOST = prior;
  });
});
