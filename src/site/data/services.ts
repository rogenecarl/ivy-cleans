// src/site/data/services.ts
import type { CityContent, SlotLink } from '@/server/content/types'
import { s, sl } from '@/server/content/slots'
import { slotLinks } from '@/server/content/links'
import { t } from '@/server/content/interpolate'

export type Service = { title: string; text: string; image: string; alt: string; width: number; height: number };

export type ServicesData = {
  heroParagraphs: string[];
  heroLinks: SlotLink[];
  serviceIntro: string[];
  serviceIntroLinks: SlotLink[];
  services: Service[];
};

// AI-class copy comes from city sections; titles, images and sizes are template. Alt templates use {cityLower} verbatim, like live.
export function servicesData(c: CityContent): ServicesData {
  return {
    heroParagraphs: sl(c, 'services.heroParagraphs'),
    heroLinks: slotLinks(c, 'services.heroParagraphs'),

    serviceIntro: sl(c, 'services.serviceIntro'),
    serviceIntroLinks: slotLinks(c, 'services.serviceIntro'),

    // slot ids are the contract the writer schemas emit; s()/sl() throw on a missing slot for that city only
    services: [
      { title: "Dusting", text: s(c, 'services.cards.dusting'), image: "/images/dusting.jpg", alt: t("home cleaning services {cityLower} {stateLower}", c), width: 401, height: 275 },
      { title: "Vacuuming", text: s(c, 'services.cards.vacuuming'), image: "/images/vacuuming.jpg", alt: t("vacuuming floors in {cityLower} {stateLower}", c), width: 401, height: 275 },
      { title: "Bathroom Cleaning", text: s(c, 'services.cards.bathroom'), image: "/images/bathroom-cleaning.jpg", alt: t("bathroom-cleaning {cityLower}", c), width: 401, height: 275 },
      { title: "Window Cleaning", text: s(c, 'services.cards.window'), image: "/images/window.jpg", alt: t("window cleaning in {cityLower} {stateLower}", c), width: 401, height: 275 },
      { title: "Upholstery Cleaning", text: s(c, 'services.cards.upholstery'), image: "/images/upholstery.jpg", alt: t("professional cleaning services {cityLower}", c), width: 401, height: 275 },
    ],
  };
}
