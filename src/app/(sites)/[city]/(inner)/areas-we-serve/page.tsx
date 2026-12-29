import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { areasHubReady, areasWeServeData, AREAS_HUB_PATH } from "@/site/data/areas-we-serve";
import { cityGuide } from "@/site/data/cleaning-tips";
import { cityHref } from "@/server/content/interpolate";
import { isMinneapolis } from "@/site/data/clone-city";

export const dynamicParams = true;

export async function generateMetadata({ params }: { params: CityParams }): Promise<Metadata> {
  const c = await cityFromParams(params);
  if (!areasHubReady(c)) return {};
  return pageMetadata(c, AREAS_HUB_PATH, areasWeServeData(c).meta);
}

export default async function AreasWeServePage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  if (!areasHubReady(c)) notFound();
  const data = areasWeServeData(c);
  const guide = cityGuide(c);
  return (
    <>
      <Breadcrumbs city={c} trail={breadcrumbs(c, { kind: "page", label: "Areas We Serve", path: AREAS_HUB_PATH })} />
      <section className="bg-[#EEF7F4] pt-[2rem] pb-[1rem] md:pt-[3rem] md:pb-[2rem] lg:pt-[8.6rem] lg:pb-[3.8rem]">
        <div className="ec">
          <h3 className="text-rust mb-[1.5rem] text-[1.6rem] leading-[1.2em] font-semibold uppercase">
            Service areas
          </h3>
          <h1 className="text-herogreen text-[2.5rem] leading-[1.2em] font-semibold md:text-[2.8rem] lg:text-[3.6rem]">
            {data.h1}
          </h1>
        </div>
      </section>
      <section className="bg-white px-[1rem] py-[3rem] lg:px-0 lg:py-[6rem]">
        <div className="ec">
          <p className="mb-[3rem] max-w-[80rem] text-[1.8rem] leading-[1.5] text-[#333]">{data.intro}</p>
          {!isMinneapolis(c) && (
            <p className="mb-[3rem] max-w-[80rem] text-[1.8rem] leading-[1.5] text-[#333]">
              Learn{" "}
              <Link href={cityHref(c, "/about")} className="text-rust underline">
                about Ivy Cleans in {c.city}
              </Link>
              , read the{" "}
              <Link href={cityHref(c, "/faq")} className="text-rust underline">
                {c.city} house cleaning FAQ
              </Link>
              , or see local notes on the{" "}
              <Link href={cityHref(c, "/blog")} className="text-rust underline">
                {c.city} cleaning blog
              </Link>
              .
            </p>
          )}
          <ul className="grid gap-[2rem] md:grid-cols-2">
            {data.areas.map((area) => (
              <li key={area.href} className="rounded-[4px] border border-[#86C6B0] bg-white p-[2rem]">
                <h2 className="text-herogreen mb-[1rem] text-[2.2rem] leading-[1.2em] font-semibold">
                  <Link href={area.href} className="hover:text-rust">
                    {area.name}
                  </Link>
                </h2>
                <p className="text-[1.6rem] leading-[1.5] text-[#333]">{area.summary}</p>
              </li>
            ))}
          </ul>
          <p className="mt-[4rem] text-[1.8rem] leading-[1.5] text-[#333]">
            See what each visit covers on our{" "}
            <Link href={data.servicesHref} className="text-rust underline">
              cleaning services
            </Link>{" "}
            page, or{" "}
            <Link href={data.bookHref} className="text-rust underline">
              book now
            </Link>
            .
            {guide && (
              <>
                {" "}
                {guide.hubLead}, read our{" "}
                <Link href={cityHref(c, guide.path)} className="text-rust underline">
                  {guide.h1}
                </Link>
                .
              </>
            )}
          </p>
        </div>
      </section>
    </>
  );
}
