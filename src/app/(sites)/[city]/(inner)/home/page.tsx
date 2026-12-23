import { permanentRedirect } from "next/navigation";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { cityHref } from "@/server/content/interpolate";

// /home duplicated the front page. Nav already points Home at /, so this URL 308s there
// instead of competing as a second homepage.
export default async function HomePage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  permanentRedirect(cityHref(c, "/"));
}
