import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { canonicalFor } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams } from "@/site/city-param";
import { cityHref, citySlug } from "@/server/content/interpolate";
import type { CityContent } from "@/server/content/types";
import { jobPageData, jobPostingJsonLd, recruitFormFields, recruitingFor, RECRUIT_FORM_COPY } from "@/site/data/recruiting";
import { jobPath, type AreaJobPage, type Recruiting } from "@/server/recruiting/config";
import { siteData } from "@/site/data/site";
import RecruitPage from "@/site/components/recruiting/RecruitPage";
import RecruitForm from "@/site/components/recruiting/RecruitForm";
import JsonLd from "@/site/components/JsonLd";

type Params = Promise<{ city: string; jobSlug: string }>;

// JobPosting markup must drop the day the opening's date passes, so the page re-renders daily
export const revalidate = 86400;
export const dynamicParams = true;

// the site's main job page, or one of its area job pages (one per area, like PeakTransport's city pages)
async function resolve(params: Params): Promise<{ c: CityContent; r: Recruiting; page?: AreaJobPage }> {
  const c = await cityFromParams(params);
  const { jobSlug } = await params;
  const r = recruitingFor(c);
  if (!r?.jobs) notFound();
  if (r.slug === jobSlug) return { c, r };
  const page = r.areaPages.find((p) => p.slug === jobSlug);
  if (!page) notFound();
  return { c, r, page };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { c, r, page } = await resolve(params);
  const { meta } = jobPageData(c, r, page);
  return { title: meta.title, description: meta.description, ...canonicalFor(c, jobPath(page ? page.slug : r.slug)) };
}

export default async function JobPage({ params }: { params: Params }) {
  const { c, r, page } = await resolve(params);
  const data = jobPageData(c, r, page);
  const slug = page ? page.slug : r.slug;
  const { site } = siteData(c);
  const pageUrl = c.status === "live" && c.domain ? `https://${c.domain}${jobPath(slug)}` : null;
  const trail = page
    ? [...breadcrumbs(c, { kind: "page", label: "Cleaning Jobs", path: jobPath(r.slug) }), { label: page.area.name, href: cityHref(c, jobPath(page.slug)) }]
    : breadcrumbs(c, { kind: "page", label: "Cleaning Jobs", path: jobPath(r.slug) });
  return (
    <>
      <Breadcrumbs trail={trail} />
      <RecruitPage
        overline="Become a Cleaning Provider"
        h1={data.h1}
        opening={data.opening}
        badge={data.open ? "Now accepting cleaners" : null}
        sections={data.sections}
        local={data.local}
        localHeading={page ? `Cleaning homes in ${page.area.name}` : `Cleaning homes in the ${c.city} area`}
        faqs={data.faqs}
        related={data.related}
        formHeading={data.formHeading}
        form={
          <RecruitForm
            kind="provider"
            cityKey={citySlug(c.city)}
            pageSlug={slug}
            fields={recruitFormFields("provider")}
            copy={{ ...RECRUIT_FORM_COPY, ...RECRUIT_FORM_COPY.provider }}
            phone={site.phone}
            phoneHref={site.phoneHref}
          />
        }
      />
      <JsonLd data={jobPostingJsonLd(c, r, pageUrl, page)} />
    </>
  );
}
