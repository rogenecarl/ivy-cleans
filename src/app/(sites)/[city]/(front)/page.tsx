import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import Hero from "@/site/components/Hero";
import FeaturedIn from "@/site/components/FeaturedIn";
import Intro from "@/site/components/Intro";
import ServiceTypes from "@/site/components/ServiceTypes";
import CtaBand from "@/site/components/CtaBand";
import Packages from "@/site/components/Packages";
import ServiceArea from "@/site/components/ServiceArea";
import Values from "@/site/components/Values";
import BeforeAfter from "@/site/components/BeforeAfter";
import Reviews from "@/site/components/Reviews";
import Faq from "@/site/components/Faq";
import JsonLd from "@/site/components/JsonLd";
import { faqPageJsonLd, introVideoJsonLd, localBusinessJsonLd } from "@/site/data/structured-data";
import { faqsFor } from "@/site/data/faqs";
import { mapSrc, mapTitle } from "@/site/data/maps";
import BlogPreview from "@/site/components/BlogPreview";
import { cityBits } from "@/server/content/store";
import { listPosts } from "@/server/blog/store";
import { cityHref, cityKeyOf } from "@/server/content/interpolate";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { siteData } from "@/site/data/site";
import { servicesData } from "@/site/data/services";
import { frontPageMeta } from "@/site/data/meta";
import { packagesData } from "@/site/data/packages";
import RecruitBand from "@/site/components/recruiting/RecruitBand";
import { homeRecruitBand } from "@/site/data/recruiting";
import { areasData } from "@/site/data/areas";
import { isMinneapolis } from "@/site/data/clone-city";

// title verbatim from ivycleans.html (page 2035). Lives here, not on the root layout, so /book-now doesn't inherit it.
export async function generateMetadata({
  params,
}: {
  params: CityParams;
}): Promise<Metadata> {
  const c = await cityFromParams(params);
  const meta = frontPageMeta(c);
  return pageMetadata(c, "/", meta);
}

export default async function Home({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const bits = cityBits(c);
  // the store is optional here: a database outage must not take the front page down
  const posts = await listPosts(cityKeyOf(c)).catch(() => []);
  const { site } = siteData(c);
  const { heroParagraphs, heroLinks, serviceIntro, serviceIntroLinks, services } = servicesData(c);
  const { packagesIntro, packages } = packagesData(c);
  const { areas } = areasData(c);
  const recruit = homeRecruitBand(c);
  const clone = isMinneapolis(c);
  const faqs = faqsFor(c);
  return (
    <main>
      <Hero
        site={site}
        heroParagraphs={heroParagraphs}
        heroLinks={heroLinks}
        bits={bits}
        heading={clone ? undefined : `House Cleaning in ${c.city}, ${c.state}`}
      />
      <FeaturedIn />
      <Intro
        serviceIntro={serviceIntro}
        serviceIntroLinks={serviceIntroLinks}
        bits={bits}
        heading={clone ? undefined : `What house cleaning in ${c.city} covers`}
        priorityHeading={clone ? undefined : `How Ivy Cleans works in ${c.city}`}
      />
      <ServiceTypes services={services} />
      <CtaBand
        site={site}
        bits={bits}
        heading={clone ? undefined : `Request a house cleaning quote in ${c.city}`}
      />
      <Packages
        packagesIntro={packagesIntro}
        packages={packages}
        site={site}
        compareHref={cityHref(c, "/cleaning-services")}
        heading={clone ? undefined : "Which house cleaning package fits your home?"}
      />
      {/* id="areas": the target of every area page's "Service Areas" crumb */}
      <ServiceArea
        id="areas"
        areas={areas}
        bits={bits}
        mapSrc={mapSrc(c, "front")}
        mapTitle={mapTitle(c, "Ivy Cleans 5821")}
        hasSuburbPages={c.hasSuburbPages}
        areaHeading={clone ? undefined : `Where does Ivy Cleans clean in ${c.city}?`}
      />
      <Values bits={bits} />
      <CtaBand
        site={site}
        bits={bits}
        heading={clone ? undefined : `Book a cleaning visit for your ${c.city} home`}
      />
      <BeforeAfter site={site} />
      <Reviews reviews={c.ops?.reviews ?? []} />
      <Faq heading={clone ? undefined : `What do ${c.city} customers ask before booking?`} items={faqs} />
      <CtaBand
        site={site}
        bits={bits}
        heading={clone ? undefined : `Schedule house cleaning in ${c.city}`}
      />
      <BlogPreview c={c} posts={posts} />
      {recruit && <RecruitBand band={recruit} />}
      <JsonLd data={localBusinessJsonLd(c)} />
      <JsonLd data={faqPageJsonLd(faqs)} />
      <JsonLd data={introVideoJsonLd(c)} />
    </main>
  );
}
