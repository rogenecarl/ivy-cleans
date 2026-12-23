import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canonicalFor } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import JsonLd from "@/site/components/JsonLd";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { cityGuide, guideArticleJsonLd, guideFaqJsonLd, CLEANING_TIPS_PATH } from "@/site/data/cleaning-tips";

export const dynamicParams = true;

export async function generateMetadata({ params }: { params: CityParams }): Promise<Metadata> {
  const c = await cityFromParams(params);
  const guide = cityGuide(c);
  if (!guide) return {};
  return { ...guide.meta, ...canonicalFor(c, CLEANING_TIPS_PATH) };
}

export default async function CleaningTipsPage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const guide = cityGuide(c);
  if (!guide) notFound();
  return (
    <>
      <Breadcrumbs trail={breadcrumbs(c, { kind: "page", label: guide.navLabel, path: CLEANING_TIPS_PATH })} />
      <section className="bg-[#EEF7F4] pt-[2rem] pb-[1rem] md:pt-[3rem] md:pb-[2rem] lg:pt-[8.6rem] lg:pb-[3.8rem]">
        <div className="ec">
          <h3 className="text-rust mb-[1.5rem] text-[1.6rem] leading-[1.2em] font-semibold uppercase">
            {guide.eyebrow}
          </h3>
          <h1 className="text-herogreen text-[2.5rem] leading-[1.2em] font-semibold md:text-[2.8rem] lg:text-[3.6rem]">
            {guide.h1}
          </h1>
        </div>
      </section>
      <section className="bg-white px-[1rem] py-[3rem] lg:px-0 lg:py-[6rem]">
        <div className="ec max-w-[90rem]">
          <p className="mb-[3rem] text-[1.8rem] leading-[1.5] text-[#333]">{guide.intro}</p>
          {guide.faqs.map((item) => (
            <section key={item.q} className="mb-[3rem]">
              <h2 className="text-herogreen mb-[1.2rem] text-[2.2rem] leading-[1.2em] font-semibold">{item.q}</h2>
              <p className="text-[1.7rem] leading-[1.5] text-[#333]">{item.a}</p>
            </section>
          ))}
          <h2 className="text-herogreen mb-[1.2rem] text-[2.2rem] leading-[1.2em] font-semibold">
            Book the visit that matches the job
          </h2>
          <ul className="mb-[2rem] list-disc space-y-[0.8rem] pl-[2rem] text-[1.7rem] leading-[1.5]">
            {guide.links.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-rust underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <JsonLd data={guideArticleJsonLd(c, guide)} />
      <JsonLd data={guideFaqJsonLd(guide)} />
    </>
  );
}
