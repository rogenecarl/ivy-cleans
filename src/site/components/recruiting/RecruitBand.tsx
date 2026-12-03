import Link from "next/link";

// Slim recruiting band at the very bottom of the front page: after every customer section, so booking comes first.
export default function RecruitBand({ band }: { band: { heading: string; text: string; link: { label: string; href: string } } }) {
  return (
    <section className="bg-[#EEF7F4] py-[3.2rem] md:py-[4rem]">
      <div className="ec flex flex-col items-center gap-[1.6rem] text-center md:flex-row md:justify-between md:text-left">
        <div>
          <p className="text-herogreen text-[2.2rem] leading-[1.25em] font-semibold md:text-[2.4rem]">{band.heading}</p>
          <p className="mt-[0.6rem] text-[1.6rem] leading-[1.5em] text-[#374151] md:text-[1.7rem]">{band.text}</p>
        </div>
        <Link
          href={band.link.href}
          className="border-herogreen text-herogreen hover:bg-herogreen inline-flex min-h-[44px] shrink-0 items-center rounded-[5px] border-2 px-[2.4rem] py-[1rem] text-[1.6rem] font-semibold transition-colors hover:text-white"
        >
          {band.link.label} &rarr;
        </Link>
      </div>
    </section>
  );
}
