import Image from "next/image";
import Link from "next/link";
/* innerSite.copyright is the same verbatim string the front footer's 50e4d28
   heading renders; reused rather than duplicated so src/data stays untouched */
import type { SiteData } from "@/site/data/site";
import { ChevronRightIcon, EnvelopeIcon, PhoneIcon } from "./Icons";

/* live footer headings: 2rem/500 on mobile, 2.4rem/500 from the desktop breakpoint up */
const headingClass = "text-center text-[2rem] leading-[1.2em] font-medium md:text-start lg:text-[2.4rem]";
const dividerClass = "my-[2rem] border-t border-white";
// post-2342.css d9d7ebf / 0c4df07: row gap split as padding-bottom + margin-top
const itemClass =
  "flex items-start justify-center gap-[0.6rem] text-[1.6rem] leading-[1.2em] font-medium md:justify-start";
const iconClass = "mt-[0.2rem] h-[1.6rem] w-[1.6rem] shrink-0";

export default function Footer({
  site,
  innerSite,
  quickLinks,
}: {
  site: SiteData["site"];
  innerSite: SiteData["innerSite"];
  // built by (front)/layout.tsx so they go through cityHref
  quickLinks: { label: string; href: string }[];
}) {
  return (
    /* live mobile footer: no top padding on the section, everything centred */
    <footer className="bg-brand pb-[1rem] text-white md:py-[2rem] lg:py-[5rem]">
      <div className="ec">
        {/* post-2342.css: columns 17.769% / 23.462% / 29.768% / 29.001% */}
        <div className="mb-[1rem] flex flex-wrap md:mb-[4rem]">
          <div className="w-full p-[10px] md:w-[17.769%]">
            <Image
              src="/images/Logo-footer.png"
              alt="Ivy Cleans"
              width={165}
              height={84}
              /* logo max-width 16rem, 10rem at <=1024; a width so the box is reserved before load */
              className="mx-auto h-auto w-[10rem] md:mx-0 lg:w-[16rem]"
            />
          </div>
          <div className="w-full p-[10px] md:w-[23.462%]">
            <h3 className={headingClass}>Contact</h3>
            <div className={dividerClass} />
            <ul className="space-y-[1.5rem]">
              <li className={itemClass}>
                <PhoneIcon className={iconClass} />
                <a href={site.phoneHref}>{site.phone}</a>
              </li>
              {/* client instruction 2026-08-22: no office address in the footer */}
              <li className={itemClass}>
                <EnvelopeIcon className={iconClass} />
                <a href={`mailto:${site.email}`}>{site.email.toLowerCase()}</a>
              </li>
            </ul>
          </div>
          {/* live: this column's whole widget-wrap is inset a further 3rem (24.96px)
              inside the column, headings and list alike */}
          <div className="w-full px-[10px] py-[20px] md:mx-[3rem] md:w-[calc(29.768%-6rem)] md:py-[10px]">
            <h3 className={headingClass}>Quick Links</h3>
            <div className={dividerClass} />
            <ul className="mx-auto w-fit space-y-[0.8rem] md:mx-0 md:w-auto">
              {quickLinks.map((l) => (
                <li key={l.href} className={itemClass}>
                  <ChevronRightIcon className={iconClass} />
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="w-full p-[10px] md:w-[29.001%]">
            <h3 className={headingClass}>Get In Touch</h3>
            <div className={dividerClass} />
            {/* live social icons render at a fixed 25px on a 95px column pitch */}
            <div className="mx-auto grid w-fit grid-cols-3 gap-x-[50px] lg:gap-x-[70px] gap-y-[27px] md:mx-0 md:gap-y-[2rem]">
              {site.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={s.label}
                  className="flex items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.icon} alt="" width={25} height={25} className="h-[25px] w-[25px] invert" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
        {/* 2db93df divider: 15px around a 1px rule, 3rem below */}
        <div className="mb-[2rem] py-[15px] md:mb-[5rem]">
          <div className="border-t border-white" />
        </div>
        {/* live 50e4d28: 1.4rem/1.2em centred; a <p> so the footer h3s are not followed by an h5 */}
        <p className="text-center text-[1.4rem] leading-[1.2em]!">{innerSite.copyright}</p>
      </div>
    </footer>
  );
}
