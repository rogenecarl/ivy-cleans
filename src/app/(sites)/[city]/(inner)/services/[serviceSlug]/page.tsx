import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import { metaDescription } from "@/site/data/meta";
import { notFound } from "next/navigation";
import { cityFromParams } from "@/site/city-param";
import type { CityContent } from "@/server/content/types";
import { SERVICE_SLUGS, serviceBySlug, serviceH1, serviceTitle } from "@/site/data/services/registry";
import type { ServiceContent } from "@/site/data/service-types";
import { moveOutData } from "@/site/data/move-out";
import { siteData } from "@/site/data/site";
import Hero from "@/site/components/service/ServiceHero";
import WhatIs from "@/site/components/service/WhatIs";
import Benefits from "@/site/components/service/Benefits";
import ServicesList from "@/site/components/service/ServicesList";
import WhyChoose from "@/site/components/service/WhyChoose";
import MoveHero from "@/site/components/move-out/MoveHero";
import WhyMoveOut from "@/site/components/move-out/WhyMoveOut";
import IncludedServices from "@/site/components/move-out/IncludedServices";
import WhyIvy from "@/site/components/move-out/WhyIvy";
import Cost from "@/site/components/move-out/Cost";
import ServiceArea from "@/site/components/ServiceArea";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { areasData } from "@/site/data/areas";
import { mapSrc } from "@/site/data/maps";
import { localBusinessJsonLd, serviceJsonLd } from "@/site/data/structured-data";
import JsonLd from "@/site/components/JsonLd";
import { cityBits } from "@/server/content/store";
import type { ServiceEntry } from "@/site/data/services/registry";
import { isAustin } from "@/site/data/austin-pages";

// Shared home for all seven services; an unregistered slug 404s via resolveService(). The [slug] route still owns
// suburb slugs and redirects the two old service URLs here.
type ServiceParams = Promise<{ city: string; serviceSlug: string }>;

async function resolveService(params: ServiceParams) {
  const c = await cityFromParams(params);
  const { serviceSlug } = await params;
  const entry = serviceBySlug(serviceSlug);
  if (entry === undefined) notFound();
  return { c, entry };
}

// all seven slugs, the same for every city; an unregistered one 404s at render, not at build
export async function generateStaticParams() {
  return SERVICE_SLUGS.map((serviceSlug) => ({ serviceSlug }));
}

// Draft cities are not in the parent's static params, so their service
// pages render on demand at /<draftCity>/services/<slug> — the preview.
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: ServiceParams;
}): Promise<Metadata> {
  const { c, entry } = await resolveService(params);
  // One title pattern for all seven (item 12); the description is still each
  // service's own.
  const title = serviceTitle(entry, c);
  const path = `/services/${(await params).serviceSlug}`;
  if (entry.kind === "template") {
    const { meta } = entry.content(c);
    return pageMetadata(c, path, { title, description: metaDescription(meta.description) });
  }
  const { moveOutMeta } = moveOutData(c);
  return pageMetadata(c, path, { title, description: metaDescription(moveOutMeta.description) });
}

export default async function ServicePage({ params }: { params: ServiceParams }) {
  const { c, entry } = await resolveService(params);
  return (
    <>
      <Breadcrumbs city={c} trail={breadcrumbs(c, { kind: "service", slug: entry.slug })} />
      {entry.kind === "template" ? (
        <TemplateService c={c} entry={entry} content={entry.content} />
      ) : (
        <MoveOutPage c={c} entry={entry} />
      )}
      <WhereWeDoIt c={c} entry={entry} />
      <JsonLd data={localBusinessJsonLd(c)} />
      <JsonLd data={serviceJsonLd(c, entry)} />
    </>
  );
}

// every service page links every area: same block, map and hasSuburbPages rule as the front page
function WhereWeDoIt({ c, entry }: { c: CityContent; entry: ServiceEntry }) {
  return (
    <ServiceArea
      areas={
        isAustin(c)
          ? areasData(c).areas.map((area) => ({
              ...area,
              label: `${entry.searchName} in ${area.name === "South Congress (SoCo)" ? "South Congress" : area.name}`,
            }))
          : areasData(c).areas
      }
      bits={cityBits(c)}
      mapSrc={mapSrc(c, "front")}
      hasSuburbPages={c.hasSuburbPages}
      heading={{ title: `Where we do ${entry.name} in ${c.city}` }}
    />
  );
}

/* Was DeepCleaningPage in the old [serviceSlug] route — JSX unchanged, now
 * driven by whichever template entry's content() the registry resolves. */
function TemplateService({
  c,
  entry,
  content,
}: {
  c: CityContent;
  entry: ServiceEntry;
  content: (c: CityContent) => ServiceContent;
}) {
  const {
    hero,
    whatIs,
    benefits,
    benefitsBgImage,
    services,
    servicesLinkHref,
    servicesLinkedItemIndex,
    whyChoose,
  } = content(c);
  const alignedHero = { ...hero, h1: serviceH1(entry, c) };
  const austinHeadings = isAustin(c)
    ? {
        whatIs: `What is ${entry.searchName.toLowerCase()} in Austin?`,
        benefits: `What are the benefits of ${entry.searchName.toLowerCase()} in Austin?`,
        services: `What does ${entry.searchName.toLowerCase()} in Austin include?`,
        whyChoose: `Why book ${entry.searchName.toLowerCase()} with Ivy Cleans in Austin?`,
      }
    : undefined;
  const pageWhatIs = austinHeadings ? { ...whatIs, h2: austinHeadings.whatIs } : whatIs;
  const pageBenefits = austinHeadings ? { ...benefits, h2: austinHeadings.benefits } : benefits;
  const pageServices = austinHeadings ? { ...services, h2: austinHeadings.services } : services;
  const pageWhyChoose = austinHeadings ? { ...whyChoose, h2: austinHeadings.whyChoose } : whyChoose;
  // The four "Set an appointment" CTAs used to hardcode "/book"; sourcing them
  // from innerSite keeps a draft city's preview inside its own tree.
  const { innerSite } = siteData(c);
  return (
    <>
      <Hero hero={alignedHero} bookHref={innerSite.bookUrl} />
      <WhatIs whatIs={pageWhatIs} />
      <Benefits
        benefits={pageBenefits}
        benefitsBgImage={benefitsBgImage}
        bookHref={innerSite.bookUrl}
      />
      <ServicesList
        services={pageServices}
        servicesLinkHref={servicesLinkHref}
        servicesLinkedItemIndex={servicesLinkedItemIndex}
        bookHref={innerSite.bookUrl}
      />
      <WhyChoose whyChoose={pageWhyChoose} bookHref={innerSite.bookUrl} />
    </>
  );
}

/* Was MoveOutPage in the old [serviceSlug] route — JSX unchanged, moved
 * across rather than the move-out components themselves. */
function MoveOutPage({ c, entry }: { c: CityContent; entry: ServiceEntry }) {
  const { moveHero, whyMoveOut, included, whyIvy, cost } = moveOutData(c);
  const { innerSite } = siteData(c);
  return (
    <>
      <MoveHero moveHero={{ ...moveHero, h1: serviceH1(entry, c) }} bookHref={innerSite.bookUrl} />
      <WhyMoveOut
        whyMoveOut={
          isAustin(c)
            ? { ...whyMoveOut, h2: "What does move out cleaning in Austin cover?" }
            : whyMoveOut
        }
        bookHref={innerSite.bookUrl}
      />
      <IncludedServices
        included={
          isAustin(c)
            ? { ...included, h2: "What services are included in a move-out cleaning?" }
            : included
        }
      />
      <WhyIvy
        whyIvy={
          isAustin(c) ? { ...whyIvy, h2: "Why book move out cleaning in Austin?" } : whyIvy
        }
      />
      <Cost cost={cost} bookHref={innerSite.bookUrl} />
    </>
  );
}
