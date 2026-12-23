import Link from "next/link";
import type { CityContent } from "@/server/content/types";
import { csServiceLinks, csServicesSection } from "@/site/data/cleaning-services";

// Body links from the packages hub to every /services/* page. Header dropdown already lists them; this is the in-page set.
export default function ServiceLinks({ c }: { c: CityContent }) {
  const links = csServiceLinks(c);
  const section = csServicesSection(c);
  return (
    <section className="px-[1rem] pt-[3rem] pb-[3rem] md:pt-[4rem] md:pb-[4rem] lg:pt-[6rem] lg:pb-[8.6rem]">
      <div className="mx-auto max-w-[119rem]">
        <h2 className="text-herogreen mb-[1.5rem] text-[2.2rem] leading-[1.2em] font-semibold md:text-[2.6rem] lg:text-[3rem]">
          {section.heading}
        </h2>
        <p className="mb-[2rem] text-[1.6rem] leading-[1.5em] text-[#000000CC] md:text-[1.8rem]">
          {section.intro}
        </p>
        <ul className="grid gap-[1.2rem] sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-herogreen hover:text-rust block rounded-[4px] border border-[rgb(134,198,176)] bg-white px-[1.6rem] py-[1.4rem] text-[1.6rem] leading-[1.2em] font-semibold md:text-[1.8rem]"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
