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
import { faqPageJsonLd, localBusinessJsonLd } from "@/site/data/structured-data";
import { faqs } from "@/site/data/faqs";
import { mapSrc } from "@/site/data/maps";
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
import { austinFrontH1, austinHomeHeadings, isAustin } from "@/site/data/austin-pages";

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
  const austin = isAustin(c) ? austinHomeHeadings() : undefined;
  return (
    <main>
      <Hero
        site={site}
        heroParagraphs={heroParagraphs}
        heroLinks={heroLinks}
        bits={bits}
        heading={austin ? austinFrontH1() : undefined}
      />
      <FeaturedIn />
      <Intro
        serviceIntro={serviceIntro}
        serviceIntroLinks={serviceIntroLinks}
        bits={bits}
        heading={austin?.intro}
        priorityHeading={austin ? "How Ivy Cleans works in Austin" : undefined}
      />
      <ServiceTypes services={services} />
      <CtaBand site={site} bits={bits} />
      <Packages
        packagesIntro={packagesIntro}
        packages={packages}
        site={site}
        compareHref={cityHref(c, "/cleaning-services")}
        heading={austin?.packages}
      />
      {/* id="areas": the target of every area page's "Service Areas" crumb */}
      <ServiceArea
        id="areas"
        areas={areas}
        bits={bits}
        mapSrc={mapSrc(c, "front")}
        hasSuburbPages={c.hasSuburbPages}
        areaHeading={austin?.areas}
      />
      <Values bits={bits} />
      <CtaBand site={site} bits={bits} />
      <BeforeAfter site={site} />
      <Reviews reviews={c.ops?.reviews ?? []} />
      <Faq heading={austin?.faq} />
      <CtaBand site={site} bits={bits} />
      <BlogPreview c={c} posts={posts} />
      {recruit && <RecruitBand band={recruit} />}
      <JsonLd data={localBusinessJsonLd(c)} />
      <JsonLd data={faqPageJsonLd(faqs)} />
    </main>
  );
}
