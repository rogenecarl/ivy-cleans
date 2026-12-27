import Image from "next/image";
import { Raleway } from "next/font/google";

// post-2035.css 744760e: Raleway, the only place on the front page
const raleway = Raleway({ subsets: ["latin"], weight: ["700"], display: "swap" });

export default function FeaturedIn() {
  return (
    /* a49eb67: 3rem, 1rem at <=1024 (no separate <=767 rule) */
    <section className="bg-brand py-[1rem] lg:py-[3rem]">
      {/* full-bleed on the live site — the logo strip spans the viewport */}
      <div className="p-[10px] text-center">
        {/* 744760e widget-container margin-bottom: 1rem on top of the kit's 2rem
            widget spacing, reset to 0 below 768px */}
        {/* a <p>: this label sits between the hero h1 and the first h2 */}
        <p
          className={`${raleway.className} mb-[2rem] text-[1.8rem] leading-[1.2em]! font-bold text-white md:mb-[3rem]`}
        >
          FEATURED IN:
        </p>
        {/* asset refreshed 2026-08-11 (1600x45); live keeps width="1824", which upscales it — w-[1824px] mirrors that */}
        <Image
          src="/images/Group-5.png"
          alt="As featured in Bloomberg, Better Homes and Gardens, USA Today, Yahoo, The Spruce, Real Homes, Apartment Therapy, Sleepopolis, and Woman's World"
          width={1824}
          height={51}
          className="mx-auto mb-[2rem] hidden h-auto w-[1824px] max-w-full md:block"
        />
        <div className="space-y-[2rem] md:hidden">
          <Image src="/images/logo-mbl1.png" alt="As featured in Bloomberg, Better Homes and Gardens, USA Today, and Yahoo" width={800} height={51} className="h-auto w-full" />
          <Image src="/images/logo-mbl2.png" alt="As featured in The Spruce, Real Homes, Apartment Therapy, Sleepopolis, and Woman's World" width={800} height={42} className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
