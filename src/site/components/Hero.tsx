import type { SiteData } from "@/site/data/site";
import type { SlotLink } from "@/server/content/types";
import type { TokenSource } from "@/server/content/interpolate";
import { t } from "@/server/content/interpolate";
import CtaButton from "./CtaButton";
import Linked from "./Linked";
import { PhoneIcon } from "./Icons";

// live wraps only the first paragraph's mid-sentence "Ivy Cleans" in <strong>; done at render so the data string stays verbatim
function boldIvyCleans(text: string) {
  const parts = text.split("Ivy Cleans");
  return parts.flatMap((part, i) =>
    i === 0 ? [part] : [<strong key={i}>Ivy Cleans</strong>, part],
  );
}

export default function Hero({
  site,
  heroParagraphs,
  heroLinks,
  bits,
  heading,
}: {
  site: SiteData["site"];
  heroParagraphs: string[];
  heroLinks?: readonly SlotLink[];
  bits: TokenSource;
  heading?: string;
}) {
  return (
    <section
      className="relative bg-cover bg-top py-[1rem] md:py-[3rem]"
      style={{ backgroundImage: "url(/images/sec01-bgg.jpg)" }}
    >
      {/* the live hero paints the model as a bottom-right background overlay,
          hidden below 1024px */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-[url(/images/woman-holding-spray-cleaner-1.png)] bg-[length:auto] bg-right-bottom bg-no-repeat lg:block"
      />
      {/* post-2035.css 616760b: 54.848% >=1441, 50% 1025-1440, 100% below; the column owns the 10px gutter */}
      <div className="relative mx-auto max-w-[132rem]">
        <div className="p-[10px] lg:w-[50%] 2xl:w-[54.848%]">
          {/* 6e13d81: 7.2rem, 4rem at <=1024 (live probe @1024: 40px), 3rem at <=767 */}
          <h1 className="text-herogreen mb-[2rem] text-[3rem] leading-[1em] font-bold md:text-[4rem] lg:text-[7.2rem]">
            {heading ?? t("Cleaning Services {city}", bits)}
          </h1>
          {/* 2018238: 1.9rem, 1.8rem at <=1024, 1.6rem at <=767 */}
          <div className="text-[1.6rem] leading-[1.5em] font-light md:text-[1.8rem] lg:text-[1.9rem]">
            {heroParagraphs.map((p, i) => (
              <p key={p.slice(0, 40)} className="mb-[2rem] last:font-bold">
                {i === 0 && (!heroLinks || heroLinks.length === 0) ? boldIvyCleans(p) : <Linked text={p} links={heroLinks} />}
              </p>
            ))}
          </div>
          <div className="mb-[2rem]">
            <CtaButton site={site} />
          </div>
          {/* 985f4a8: margin-bottom -3.5rem leaves 0.5rem of the widget spacing */}
          <p className="mb-[0.5rem] text-[1.6rem] leading-[1.5em] font-bold md:text-[1.8rem] lg:text-[2rem]">
            Prefer to call? We&rsquo;re available now.
          </p>
          {/* a div, not a <p>: globals.css's unlayered p rule would beat leading-[1.2em]. Icon box 3rem + 25% margin */}
          <div className="flex items-center text-[3rem] leading-[1.2em]">
            <PhoneIcon className="mr-[0.75rem] h-[3rem] w-[3rem]" />
            <a href={site.phoneHref}>{site.phone}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
