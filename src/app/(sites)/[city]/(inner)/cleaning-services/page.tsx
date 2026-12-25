import type { Metadata } from "next";
import { pageMetadata } from "@/site/data/seo";
import Breadcrumbs from "@/site/components/inner/Breadcrumbs";
import { breadcrumbs } from "@/site/data/breadcrumbs";
import { csH1, csMeta, rooms } from "@/site/data/cleaning-services";
import { cityFromParams, type CityParams } from "@/site/city-param";
import { siteData } from "@/site/data/site";
import PlansHeader from "@/site/components/cleaning-services/PlansHeader";
import PackagesBar from "@/site/components/cleaning-services/PackagesBar";
import RoomChecklist from "@/site/components/cleaning-services/RoomChecklist";
import ServiceLinks from "@/site/components/cleaning-services/ServiceLinks";

export async function generateMetadata({ params }: { params: CityParams }): Promise<Metadata> {
  const c = await cityFromParams(params);
  return pageMetadata(c, "/cleaning-services", csMeta(c));
}

export default async function CleaningServicesPage({ params }: { params: CityParams }) {
  const c = await cityFromParams(params);
  const { innerSite } = siteData(c);
  return (
    <>
      <Breadcrumbs
        city={c}
        trail={breadcrumbs(c, { kind: "page", label: "Cleaning Services", path: "/cleaning-services" })}
      />
      <PlansHeader city={c.city} state={c.state} heading={csH1(c)} />
      <PackagesBar innerSite={innerSite} />
      {rooms.map((r, i) => (
        <RoomChecklist key={r.name} room={r} last={i === rooms.length - 1} />
      ))}
      <ServiceLinks c={c} />
    </>
  );
}
