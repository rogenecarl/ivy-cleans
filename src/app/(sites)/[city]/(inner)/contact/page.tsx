import type { Metadata } from "next";
import { canonicalFor } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { citySlug } from "@/server/content/interpolate";
import { contactData } from "@/site/data/contact";
import ContactHeader from "@/site/components/contact/ContactHeader";
import ContactFormDisplay from "@/site/components/contact/ContactFormDisplay";
import ContactMap from "@/site/components/contact/ContactMap";
import Link from "next/link";
import { contactRecruitLine } from "@/site/data/recruiting";
import ContactInfo from "@/site/components/contact/ContactInfo";

// the city is resolved per request, never at module scope
export async function generateMetadata({
  params,
}: {
  params: CityParams;
}): Promise<Metadata> {
  const c = await cityFromParams(params);
  const { contactMeta } = contactData(c);
  return {
    title: contactMeta.title,
    description: contactMeta.description,
    ...canonicalFor(c, "/contact"),
  };
}

// post-34.css c5d4ce7: gradient #EEF7F4 15% / white, padding 0 0 9.6rem / 0 1rem 4rem / 0 1rem 3rem; the row is one rounded
// card spanning the full 119rem (no .ec gutter; it lives inside the column paddings). Columns stack at 767, not 1024.
// left 2e9a1fb: white, border-y border-l #E5E7EB, padding 4.8rem / 2rem. right 15f9315: #ECF9F9, border-y border-r, padding 2.4rem / 2rem.
export default async function ContactPage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const {
    contactHeader,
    contactFields,
    contactSubmitLabel,
    contactMap,
    contactInfo,
    contactResult,
  } = contactData(c);
  const recruit = contactRecruitLine(c);
  return (
    <>
      <Breadcrumbs trail={breadcrumbs(c, { kind: "page", label: "Contact", path: "/contact" })} />
      <ContactHeader variant="banner" contactHeader={contactHeader} />
      <section className="bg-[linear-gradient(180deg,#EEF7F4_15%,#FFFFFF_15%)] px-[1rem] pb-[3rem] md:pb-[4rem] lg:px-0 lg:pb-[9.6rem]">
        <div className="mx-auto max-w-[119rem]">
          <div className="flex flex-col overflow-hidden rounded-[4px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] md:flex-row">
            <div className="w-full border-y border-l border-[#E5E7EB] bg-white p-[2rem] md:w-1/2 lg:p-[4.8rem]">
              <ContactHeader variant="form" contactHeader={contactHeader} />
              <ContactFormDisplay
                cityKey={citySlug(c.city)}
                contactFields={contactFields}
                contactSubmitLabel={contactSubmitLabel}
                contactResult={contactResult}
              />
              {recruit && (
                <p className="mt-[2rem] border-t border-[#E5E7EB] pt-[1.6rem] text-[1.5rem] leading-[1.5em] text-[#374151]">
                  {recruit.lead}{" "}
                  <Link href={recruit.link.href} className="text-rust font-semibold underline-offset-4 hover:underline">
                    {recruit.link.label} &rarr;
                  </Link>
                </p>
              )}
            </div>
            <div className="w-full border-y border-r border-[#E5E7EB] bg-[#ECF9F9] p-[2rem] md:w-1/2 lg:p-[2.4rem]">
              <ContactMap contactMap={contactMap} />
              <ContactInfo contactInfo={contactInfo} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
