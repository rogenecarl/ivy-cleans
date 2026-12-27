import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { notFound, permanentRedirect } from "next/navigation";
import { cityFromParams } from "@/site/city-param";
import { citySlug, cityHref } from "@/server/content/interpolate";
import type { CityContent } from "@/server/content/types";
import { getCity } from "@/server/content/store";
import { suburbData, type SuburbRef } from "@/site/data/suburb";
import { siteData } from "@/site/data/site";
import { isRetiredLegacyPost, legacyTarget } from "@/site/data/legacy-urls";
import SuburbHero from "@/site/components/area/SuburbHero";
import HouseCleaning from "@/site/components/area/HouseCleaning";
import SuburbBenefits from "@/site/components/area/Benefits";
import OtherServices from "@/site/components/area/OtherServices";
import NearbyAreas from "@/site/components/area/NearbyAreas";
import WorkInAction from "@/site/components/area/WorkInAction";
import SuburbClosing from "@/site/components/area/Closing";
import JsonLd from "@/site/components/JsonLd";
import AreaRecruitLine from "@/site/components/recruiting/AreaRecruitLine";
import { areaRecruitLine } from "@/site/data/recruiting";
import { faqPageJsonLd, localBusinessJsonLd } from "@/site/data/structured-data";
import FaqAccordion from "@/site/components/faq-page/FaqAccordion";

// Root-level slugs: stored suburb slugs render here; /deep-cleaning-<city> and /<city>-move-out-cleaning-services
// 308 to /services/..., and WordPress-era slugs with a replacement 308 there (all indexed URLs). Retired posts 410
// from the proxy; this 404 is the fallback if a request reaches the page. Anything else 404s.
// Static sibling routes win because Next matches them first.
type SlugParams = Promise<{ city: string; slug: string }>;

function redirectSlugs(c: CityContent) {
  const slug = citySlug(c.city);
  return {
    deep: `deep-cleaning-${slug}`,
    move: `${slug}-move-out-cleaning-services`,
  };
}

type Resolved = { c: CityContent; suburb: SuburbRef };

// which slug this request addresses, or notFound(); page and generateMetadata both dispatch through here
async function resolveSlug(params: SlugParams): Promise<Resolved> {
  const c = await cityFromParams(params);
  const { slug } = await params;
  const redirects = redirectSlugs(c);
  if (slug === redirects.deep) {
    permanentRedirect(cityHref(c, "/services/deep-cleaning"));
  }
  if (slug === redirects.move) {
    permanentRedirect(cityHref(c, "/services/move-in-move-out-cleaning"));
  }
  const legacy = legacyTarget(slug);
  if (legacy !== null) permanentRedirect(cityHref(c, legacy));
  if (isRetiredLegacyPost(slug)) notFound();
  const suburb = c.research.suburbs.find((s) => s.slug === slug);
  if (suburb !== undefined) return { c, suburb };
  notFound();
}

// runs once per city from the parent segment's params. Suburb slugs only when hasSuburbPages.
export async function generateStaticParams({ params }: { params: { city: string } }) {
  const c = await getCity(params.city);
  const { deep, move } = redirectSlugs(c);
  const slugs = [{ slug: deep }, { slug: move }];
  if (c.hasSuburbPages) {
    for (const suburb of c.research.suburbs) slugs.push({ slug: suburb.slug });
  }
  return slugs;
}

// Draft cities are not in the parent's static params, so their pages render
// on demand at /<draftCity>/<slug> — the preview.
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: SlugParams }): Promise<Metadata> {
  const resolved = await resolveSlug(params);
  const { suburbMeta } = suburbData(resolved.c, resolved.suburb);
  return pageMetadata(resolved.c, `/${resolved.suburb.slug}`, suburbMeta);
}

export default async function InnerSlugPage({ params }: { params: SlugParams }) {
  const resolved = await resolveSlug(params);
  return <SuburbPage c={resolved.c} suburb={resolved.suburb} />;
}

/* New for Plan 5, Task 2 — one page per suburb.slug (c.research.suburbs). */
function SuburbPage({ c, suburb }: { c: CityContent; suburb: SuburbRef }) {
  const { hero, houseCleaning, benefits, nearby, otherServices, workInAction, closing, faqs } = suburbData(
    c,
    suburb,
  );
  const { innerSite } = siteData(c);
  const recruit = areaRecruitLine(c, suburb);
  return (
    <>
      <Breadcrumbs city={c} trail={breadcrumbs(c, { kind: "area", name: suburb.name, slug: suburb.slug })} />
      <SuburbHero hero={hero} bookHref={innerSite.bookUrl} />
      <HouseCleaning houseCleaning={houseCleaning} />
      <SuburbBenefits benefits={benefits} bookHref={innerSite.bookUrl} />
      <NearbyAreas nearby={nearby} />
      <OtherServices otherServices={otherServices} />
      <WorkInAction workInAction={workInAction} />
      <SuburbClosing closing={closing} bookHref={innerSite.bookUrl} />
      {faqs.length > 0 && (
        <section className="bg-white px-[1rem] py-[3rem] lg:px-0 lg:py-[6rem]">
          <div className="ec max-w-[90rem]">
            <h2 className="text-herogreen mb-[2rem] text-center text-[2.4rem] leading-[1.2em] font-semibold md:text-[3rem]">
              Questions about house cleaning in {suburb.name}
            </h2>
            <FaqAccordion items={faqs} />
          </div>
        </section>
      )}
      {recruit && <AreaRecruitLine line={recruit} />}
      <JsonLd data={localBusinessJsonLd(c)} />
      {faqs.length > 0 && <JsonLd data={faqPageJsonLd(faqs)} />}
    </>
  );
}
