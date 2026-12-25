import type { CityContent } from "@/server/content/types";
import { cityHref, t } from "@/server/content/interpolate";
import { allServices } from "./services/registry";
import { isMinneapolis } from "./clone-city";

// our SEO copy, not the live page's: live had a city-less title and a description scraped from the page text
export const csMeta = (c: CityContent) => ({
  title: t("House Cleaning Packages in {city}, {state} | Ivy Cleans", c),
  description: isMinneapolis(c)
    ? t(
        "Compare house cleaning services in {city}, {state}: Basic, Deep, and Moving packages from Ivy Cleans, with a room-by-room list of what each visit covers.",
        c,
      )
    : t(
        "Compare house cleaning packages in {city}, {state}: Basic, Deep, and Moving visits from Ivy Cleans, with a room-by-room list of what each visit covers.",
        c,
      ),
});

export const csH1 = (c: CityContent) =>
  isMinneapolis(c)
    ? t("House Cleaning Services in {city}, {state}", c)
    : t("House Cleaning Packages in {city}, {state}", c);

export const tiers = ["Basic", "Deep", "Moving"] as const;

export const csServicesSection = (c: CityContent) => ({
  heading: isMinneapolis(c)
    ? t("House cleaning services in {city}", c)
    : t("Which house cleaning services are available in {city}?", c),
  intro: t("Each {city} cleaning service has its own page with what that visit covers.", c),
});

export function csServiceLinks(c: CityContent): { label: string; href: string }[] {
  return allServices().map((s) => ({
    label: s.name,
    href: cityHref(c, `/services/${s.slug}`),
  }));
}

export type ChecklistItem = { label: string; basic: boolean; deep: boolean; moving: boolean };
export type Room = { name: string; items: ChecklistItem[] };

// Extracted from cleaning-services.html: check-circle = included, x-circle = excluded, per Basic/Deep/Moving cell
export const rooms: Room[] = [
  {
    name: "Living Rooms / Bedrooms / Hallways",
    items: [
      { label: "Sweep & Mop All Hard Wood / Tile Flooring", basic: true, deep: true, moving: true },
      { label: "Vacuum Carpets & Around Furniture", basic: true, deep: true, moving: true },
      { label: "Change Linens / Make Beds **", basic: true, deep: true, moving: true },
      { label: "Clean / Wipe Mirrors & Glass Items", basic: true, deep: true, moving: true },
      { label: "Dust Doors & Door Frames", basic: false, deep: true, moving: true },
      { label: "Clean Baseboards", basic: false, deep: true, moving: true },
      { label: "Vacuum / Clean Inside furniture", basic: false, deep: false, moving: true },
      { label: "Set / Stage Living Room Items *", basic: false, deep: false, moving: true },
      { label: "Dust Ceiling Fans & Remove Cobwebs *", basic: false, deep: false, moving: true },
    ],
  },
  {
    name: "Bathrooms",
    items: [
      { label: "Sweep & Mop All Flooring", basic: true, deep: true, moving: true },
      { label: "Dust Reachable Vents", basic: true, deep: true, moving: true },
      { label: "Cleaning Of Inside, Outside, and Around Toilet", basic: true, deep: true, moving: true },
      { label: "Wipe, Clean & Dry sink / Faucets", basic: true, deep: true, moving: true },
      { label: "Cleaning Of Shower & Or Tub", basic: false, deep: true, moving: true },
      { label: "Tile & Grout Cleaning", basic: false, deep: true, moving: true },
      { label: "Clean Exteriors Of Cabinets & Drawers", basic: false, deep: false, moving: true },
      { label: "Wipe Mirrors & Glass Items", basic: false, deep: false, moving: true },
      { label: "Clean Baseboards", basic: false, deep: false, moving: true },
    ],
  },
  {
    name: "Kitchens",
    items: [
      { label: "Sweep & Mop All Flooring", basic: true, deep: true, moving: true },
      { label: "Dust Reachable Vents", basic: true, deep: true, moving: true },
      { label: "Wipe, Clean & Dry Sink / Faucets", basic: true, deep: true, moving: true },
      { label: "Dust & Wipe All Kitchen Items Left On Counter Tops", basic: true, deep: true, moving: true },
      {
        label: "Clean Exterior Surfaces Of Fridge, Stove, Microwave, and Dishwasher",
        basic: false,
        deep: true,
        moving: true,
      },
      {
        label: "Clean the Inside Of the Fridge, Stove, Microwave, and Dishwasher",
        basic: false,
        deep: true,
        moving: true,
      },
      { label: "Clean Hood Vents & Light Switches", basic: false, deep: false, moving: true },
      { label: "Clean Exteriors Of Cabinets & Drawers", basic: false, deep: false, moving: true },
      { label: "Clean & Sanitizing Of Counter Tops & Ledges", basic: false, deep: false, moving: true },
    ],
  },
];
