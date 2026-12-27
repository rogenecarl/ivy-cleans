import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keep the on-screen route indicator out of fidelity screenshots
  devIndicators: false,
  // photo uploads arrive through a server action, several phone photos at a time; the default 1 MB would refuse one
  experimental: { serverActions: { bodySizeLimit: '40mb' } },
  // first-party PostHog proxy: static + remote config before the catch-all, matching PostHog's rewrite order
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
};

export default nextConfig;
