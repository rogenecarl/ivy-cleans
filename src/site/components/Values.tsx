import Image from "next/image";
import type { TokenSource } from "@/server/content/interpolate";
import { t } from "@/server/content/interpolate";

export default function Values({ bits }: { bits: TokenSource }) {
  return (
    <section
      className="bg-cover bg-top pt-[1rem] md:py-[2rem] lg:py-[6rem] xl:py-[5rem]"
      style={{ backgroundImage: "url(/images/Rectangle-12.jpg)" }}
    >
      {/* post-2035.css .sec08 container: max-width 128rem */}
      <div className="ec mx-auto max-w-[128rem]! text-center">
        {/* 7e03a53: widget-container margin-bottom -1rem below 768px */}
        <h2 className="mb-[1rem] text-[2.8rem] leading-[1.2em] font-bold md:mb-[2rem] md:text-[4rem] lg:text-[4.5rem]">
          Our Values &amp; Guarantee
        </h2>
        <Image
          src="/images/guarantee-icon-1.png"
          alt="100% satisfaction guarantee seal"
          width={299}
          height={298}
          className="mx-auto mb-[2rem] h-auto w-[185px] md:w-[299px]"
        />
        <div className="text-[1.7rem] leading-[1.5em] font-light md:text-[1.9rem] lg:text-[2rem]">
          <p className="mb-[2rem]">
            <strong className="font-bold">{t("Ivy Cleans cleans homes in {city}.", bits)}</strong> We wipe kitchens, baths, floors, and the trim a regular visit can skip, including baseboards, vents, and fan blades.
          </p>
          <p className="mb-[2rem]">
            {t(
              "If a stain or hard-water film will not come out, we say so. You get a clear scope, a booked time, and your {city} home cleaned to that scope.",
              bits,
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
