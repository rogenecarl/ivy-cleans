import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { canonicalFor } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams } from "@/site/city-param";
import { citySlug } from "@/server/content/interpolate";
import type { CityContent } from "@/server/content/types";
import { partnerPageData, recruitFormFields, recruitingFor, RECRUIT_FORM_COPY } from "@/site/data/recruiting";
import { partnerPath, type Recruiting } from "@/server/recruiting/config";
import { siteData } from "@/site/data/site";
import RecruitPage from "@/site/components/recruiting/RecruitPage";
import RecruitForm from "@/site/components/recruiting/RecruitForm";

type Params = Promise<{ city: string; metroSlug: string }>;

export const dynamicParams = true;

// never JobPosting markup here: partners are businesses, not job seekers (spec)
async function resolve(params: Params): Promise<{ c: CityContent; r: Recruiting; slug: string }> {
  const c = await cityFromParams(params);
  const { metroSlug } = await params;
  const r = recruitingFor(c);
  if (!r?.partner || r.slug !== metroSlug) notFound();
  return { c, r, slug: metroSlug };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { c, r, slug } = await resolve(params);
  const { meta } = partnerPageData(c, r);
  return { title: meta.title, description: meta.description, ...canonicalFor(c, partnerPath(slug)) };
}

export default async function PartnerPage({ params }: { params: Params }) {
  const { c, r, slug } = await resolve(params);
  const data = partnerPageData(c, r);
  const { site } = siteData(c);
  return (
    <>
      <Breadcrumbs trail={breadcrumbs(c, { kind: "page", label: "Subcontract Work", path: partnerPath(slug) })} />
      <RecruitPage
        overline="Partner with Ivy Cleans"
        h1={data.h1}
        opening={data.opening}
        badge={null}
        sections={data.sections}
        local={data.local}
        localHeading={`Working in the ${c.city} area`}
        faqs={data.faqs}
        related={data.related}
        formHeading="Send a partner request"
        applyLabel="Send a partner request"
        form={
          <RecruitForm
            kind="partner"
            cityKey={citySlug(c.city)}
            pageSlug={slug}
            fields={recruitFormFields("partner")}
            copy={{ ...RECRUIT_FORM_COPY, ...RECRUIT_FORM_COPY.partner }}
            phone={site.phone}
            phoneHref={site.phoneHref}
          />
        }
      />
    </>
  );
}
