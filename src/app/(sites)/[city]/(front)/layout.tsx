// page views for the public city sites only (Vercel Web Analytics); the console has no tracker
import { Analytics } from "@vercel/analytics/next";
import TopBar from "@/site/components/TopBar";
import Header from "@/site/components/Header";
import Footer from "@/site/components/Footer";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { cityHref } from "@/server/content/interpolate";
import { siteData } from "@/site/data/site";
import { providerLink } from "@/site/data/recruiting";
import { AREAS_HUB_PATH, areasHubReady } from "@/site/data/areas-we-serve";
import { cityGuide } from "@/site/data/cleaning-tips";

export default async function FrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: CityParams;
}) {
  const c = await cityFromParams(params);
  const { site, innerSite } = siteData(c);
  const provider = providerLink(c);
  // footer Quick Links, verbatim from post-2342.css, built here so they go through cityHref
  const guide = cityGuide(c);
  const quickLinks = [
    { label: "Home", href: cityHref(c, "/") },
    ...(areasHubReady(c) ? [{ label: "Areas We Serve", href: cityHref(c, AREAS_HUB_PATH) }] : []),
    { label: "Blog", href: cityHref(c, "/blog") },
    ...(guide ? [{ label: guide.navLabel, href: cityHref(c, guide.path) }] : []),
    { label: "Contact", href: cityHref(c, "/contact") },
    { label: "FAQ", href: cityHref(c, "/faq") },
    ...(provider ? [provider] : []),
  ];
  return (
    <>
      <TopBar site={site} homeHref={cityHref(c, "/")} />
      <Header site={site} />
      {children}
      <Footer site={site} innerSite={innerSite} quickLinks={quickLinks} />
      <Analytics />
    </>
  );
}
