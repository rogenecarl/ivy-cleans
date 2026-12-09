import Link from "next/link";
import type { Faq, ListSection } from "@/site/data/recruiting";

// Body of a job page or the partner page: heading band (same steps as /privacy-policy and /faq), content column,
// and the form beside it from lg up (sticky), below it on phones.
export default function RecruitPage({
  overline,
  h1,
  opening,
  badge,
  sections,
  local,
  localHeading,
  faqs,
  related,
  formHeading,
  form,
  applyLabel = 'Apply now',
}: {
  overline: string;
  h1: string;
  opening: string;
  badge: string | null;
  sections: ListSection[];
  local: string;
  localHeading: string;
  faqs: Faq[];
  related: { label: string; href: string }[];
  formHeading: string;
  form: React.ReactNode;
  /** The mobile jump-to-form button. */
  applyLabel?: string;
}) {
  const h2 = "text-herogreen mb-[1.2rem] text-[2.2rem] leading-[1.25em] font-semibold md:text-[2.6rem]";
  const p = "mb-[1.2rem] text-[1.6rem] leading-[1.6em] text-[#374151] md:text-[1.7rem]";
  return (
    <>
      <section className="bg-[#EEF7F4] pt-[2rem] pb-[2.4rem] md:pt-[3rem] md:pb-[3.2rem] lg:pt-[6rem] lg:pb-[4.8rem]">
        <div className="ec">
          <p className="text-rust mb-[1.2rem] text-[1.5rem] leading-[1.2em] font-semibold uppercase md:text-[1.6rem]">{overline}</p>
          <h1 className="text-herogreen max-w-[90rem] text-[2.6rem] leading-[1.2em] font-semibold md:text-[3rem] lg:text-[3.8rem]">{h1}</h1>
          <p className="mt-[1.6rem] max-w-[80rem] text-[1.7rem] leading-[1.6em] text-[#1f2937] md:text-[1.9rem]">{opening}</p>
          {badge && (
            <p className="mt-[1.6rem] inline-block rounded-full bg-[#37745F] px-[1.6rem] py-[0.6rem] text-[1.4rem] font-semibold text-white">{badge}</p>
          )}
          {/* below lg the form sits under all the content; this jumps straight to it */}
          <a
            href="#apply"
            className="bg-rust border-rust hover:text-rust mt-[2rem] flex min-h-[44px] w-full items-center justify-center rounded-[5px] border px-[2.4rem] py-[1rem] text-[1.6rem] font-bold text-white uppercase transition-colors hover:bg-white sm:w-auto sm:inline-flex lg:hidden"
          >
            {applyLabel} &darr;
          </a>
        </div>
      </section>

      <section className="py-[3.2rem] md:py-[4.8rem]">
        <div className="ec grid items-start gap-[3.2rem] lg:grid-cols-[3fr_2fr] lg:gap-[4.8rem]">
          <div>
            {sections.map((s) => (
              <div key={s.heading} className="mb-[3.2rem]">
                <h2 className={h2}>{s.heading}</h2>
                {s.paragraphs.map((text) => (
                  <p key={text} className={p}>
                    {text}
                  </p>
                ))}
                {s.links && s.links.length > 0 && (
                  <ul className="mt-[0.8rem] flex flex-wrap gap-[0.8rem]">
                    {s.links.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          className="text-herogreen hover:border-rust hover:text-rust inline-flex min-h-[40px] items-center rounded-[6px] border border-[#86C6B0] bg-white px-[1.4rem] py-[0.6rem] text-[1.5rem] font-semibold"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                {s.items && s.items.length > 0 && (
                  <ul className="mt-[0.4rem] list-disc pl-[2.4rem] text-[1.6rem] leading-[1.6em] text-[#374151] md:text-[1.7rem]">
                    {s.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <div className="mb-[3.2rem]">
              <h2 className={h2}>{localHeading}</h2>
              {local.split(/\n{2,}/).map((para) => (
                <p key={para.slice(0, 40)} className={p}>
                  {para}
                </p>
              ))}
            </div>

            <div className="mb-[3.2rem]">
              <h2 className={h2}>Questions and answers</h2>
              <dl>
                {faqs.map((f) => (
                  <div key={f.q} className="border-b border-[#D7EDE5] py-[1.4rem]">
                    <dt className="text-[1.7rem] font-semibold text-[#1f2937]">{f.q}</dt>
                    <dd className="mt-[0.4rem] text-[1.6rem] leading-[1.6em] text-[#374151]">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {related.length > 0 && (
              <ul className="flex flex-col gap-[0.8rem] text-[1.6rem]">
                {related.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-rust font-semibold underline-offset-4 hover:underline">
                      {l.label} &rarr;
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div id="apply" className="scroll-mt-[10rem] rounded-[8px] bg-[#40907A] p-[2rem] md:p-[3.2rem] lg:sticky lg:top-[10rem]">
            <h2 className="mb-[2rem] text-[2.2rem] leading-[1.25em] font-semibold text-white md:text-[2.4rem]">{formHeading}</h2>
            {form}
          </div>
        </div>
      </section>
    </>
  );
}
