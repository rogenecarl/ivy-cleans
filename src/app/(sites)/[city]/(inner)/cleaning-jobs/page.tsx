import { notFound, permanentRedirect } from "next/navigation";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { providerHref } from "@/site/data/recruiting";

// /cleaning-jobs forwards to the site's one recruiting page (each site has a single job page for its own city)
export default async function CleaningJobsIndex({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const href = providerHref(c);
  if (!href) notFound();
  permanentRedirect(href);
}
