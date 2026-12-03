import Link from "next/link";

// one quiet line at the bottom of an area page, linking to that area's cleaning-jobs page
export default function AreaRecruitLine({ line }: { line: { lead: string; link: { label: string; href: string } } }) {
  return (
    <section className="bg-[#EEF7F4] py-[2rem] md:py-[2.4rem]">
      <p className="ec text-center text-[1.6rem] leading-[1.5em] text-[#374151] md:text-[1.8rem]">
        {line.lead}{" "}
        <Link href={line.link.href} className="text-rust font-semibold underline-offset-4 hover:underline">
          {line.link.label} &rarr;
        </Link>
      </p>
    </section>
  );
}
