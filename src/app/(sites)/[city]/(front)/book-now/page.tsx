import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { citySlug, t } from "@/server/content/interpolate";
import { bookData } from "@/site/data/book";
import BookNowSection from "@/site/components/book/BookNowSection";

// the city is resolved per request, never at module scope
export async function generateMetadata({
  params,
}: {
  params: CityParams;
}): Promise<Metadata> {
  const c = await cityFromParams(params);
  const { bookNowMeta } = bookData(c);
  return pageMetadata(c, "/book-now", bookNowMeta);
}

// book-now.html uses the front templates (2338/2342), hence the (front) group; the old /book 308s here
export default async function BookNowPage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const { bookLeadIn, bookFields, bookSubmitLabel, afterQuote, comingSoon } = bookData(c);
  return (
    <BookNowSection
      heading={t("Book House Cleaning in {city}, {state}", c)}
      bookLeadIn={bookLeadIn}
      bookFields={bookFields}
      bookSubmitLabel={bookSubmitLabel}
      afterQuote={afterQuote}
      comingSoon={comingSoon}
      cityKey={citySlug(c.city)}
    />
  );
}
