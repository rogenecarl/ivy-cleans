// post-30.css 2ad1b48: padding 8.6rem 0 3.8rem / 3rem 0 2rem / 2rem 0 1rem; eyebrow 1bfde0d 1rem below
export default function PlansHeader({
  city,
  state,
  heading,
}: {
  city: string;
  state: string;
  heading?: string;
}) {
  return (
    <section className="bg-[#EEF7F4] pt-[2rem] pb-[1rem] md:pt-[3rem] md:pb-[2rem] lg:pt-[8.6rem] lg:pb-[3.8rem]">
      <div className="ec">
        <h3 className="text-rust mb-[1rem] text-[1.6rem] leading-[1.2em] font-semibold uppercase">
          CLEANING PLANS
        </h3>
        <h1 className="text-herogreen text-[2.5rem] leading-[1.2em] font-semibold md:text-[2.8rem] lg:text-[3.6rem]">
          {heading ?? `House Cleaning Services in ${city}, ${state}`}
        </h1>
      </div>
    </section>
  );
}
