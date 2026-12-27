// Placeholder-grade copy, same structure as deep-cleaning.ts. whatIs.local is the one generated field, read with sOpt.

import type { CityContent } from '@/server/content/types'
import { sOpt, serviceSlots } from '@/server/content/slots'
import { slotLinks } from '@/server/content/links'
import { t } from '@/server/content/interpolate'
import type { ServiceContent } from '@/site/data/service-types'
import { isAlexandria, isBowie } from '@/site/data/clone-city'

export function apartmentCleaningData(c: CityContent): ServiceContent {
  return {
    meta: {
      title: t("Apartment & Condo Cleaning {city}", c),
      description: isAlexandria(c) || isBowie(c)
        ? t(
            "Apartment and condo cleaning in {city}, {state} for rentals and smaller homes. We clean kitchens, baths, and floors inside your unit. Request a quote.",
            c,
          )
        : t(
            "Apartment and condo cleaning in {city}, {state} for rentals and smaller homes, including building access and shared hallways. Book Ivy Cleans.",
            c
          ),
    },

    hero: {
      h1: t("Apartment & Condo Cleaning {city}", c),
      paragraphs: [
        t(
          "At Ivy Cleans, we provide apartment cleaning for renters and owners throughout {city} and the surrounding areas. Apartment and condo living comes with its own layout, building rules, and shared-space considerations, so we tailor every visit to fit your unit.",
          c
        ),
        "Contact us today to book your quote.",
      ],
    },

    whatIs: {
      h2: "What is Apartment & Condo Cleaning?",
      // Break AFTER the ampersand, never before it and never inside a
      // proper noun: "What is Apartment & / Condo Cleaning?"
      h2BreakAfter: 4,
      text: "Apartment and condo cleaning is a cleaning service scaled to the way people actually live in multi unit buildings, with smaller square footage, in unit laundry closets, compact kitchens, and shared hallways or elevators to move through. It covers the same thorough cleaning of kitchens, bathrooms, floors, and living spaces as a house cleaning, adjusted for building access windows, HOA or property management guidelines, and the quieter, low odor approach that shared HVAC systems and close neighbors often call for.",
      image: "/images/deep-img1.jpg",
      local: sOpt(c, serviceSlots('apartment-cleaning')[0]),
      localLinks: slotLinks(c, serviceSlots('apartment-cleaning')[0]),
    },

    benefitsBgImage: "/images/deep-bg4.jpg",

    benefits: {
      h2: t("Benefits of Apartment & Condo Cleaning {city}", c),
      intro: [
        "Apartment and condo cleaning is built around the realities of multi-unit living. Smaller floor plans mean every surface counts, and shared building policies mean the cleaning has to be considerate of neighbors, elevators, and posted access hours.",
        "The benefit of a service built for apartments and condos is that nothing gets overlooked simply because a unit is smaller than a house. Ivy Cleans treats every apartment and condo with the same thoroughness as a full-size home, scaled to fit the space and the building.",
      ],
      listIntro: t("There are many benefits to apartment and condo cleaning in {city}, including:", c),
      items: [
        "A cleaning routine scaled to compact kitchens, bathrooms, and living spaces",
        "Consideration for building access windows and HOA guidelines",
        "Low-odor products suited to shared ventilation systems",
        "Attention to in-unit laundry closets and balconies or patios",
        "A more comfortable, guest-ready living space",
      ],
      outro:
        "At Ivy Cleans, we use eco-friendly cleaning products and techniques to ensure that your apartment or condo is not only clean but also safe for you, your family, and your pets, and respectful of the neighbors and building staff around you.",
    },

    services: {
      h2: t("Apartment & Condo Cleaning Services {city}", c),
      image: "/images/deep-img2.jpg",
      listIntro: t("Our apartment and condo cleaning services in {city} include:", c),
      items: [
        "Thorough cleaning of kitchen counters, cabinets, and appliance exteriors",
        "Cleaning of floors, carpets, and area rugs throughout the unit",
        "Scrubbing and disinfecting of bathrooms, including toilets, sinks, and showers",
        "Dusting of surfaces, blinds, and ceiling fans",
        "Wiping down balcony or patio doors and railings",
        "Removal of trash and recycling per building guidelines",
      ],
      note: t(
        "Buildings in {city} differ on access hours, check-in, and trash rules. We schedule the visit around those policies.",
        c
      ),
      contact: t("Contact us today to discuss your apartment or condo cleaning needs in {city}.", c),
    },

    servicesLinkHref: "",
    servicesLinkedItemIndex: -1,

    whyChoose: {
      h2: t("Why Choose Ivy Cleans for Apartment & Condo Cleaning {city}?", c),
      paragraphs: [
        t(
          "Ivy Cleans cleans apartments and condos in {city}. The visit covers kitchens, baths, floors, and the glass and tracks that collect dust in a smaller floor plan.",
          c
        ),
        "We work around building check-in, elevator time, and posted access hours, and we tell you if a stain or hard-water film will not come out.",
      ],
      listIntro: "Here is a brief list of our best qualities:",
      qualities: [
        {
          title: "Attention to Detail",
          text: t(
            "At Ivy Cleans, we take great pride in our attention to detail regarding apartment and condo cleaning in {city}. Our experienced cleaners will leave no stone unturned in even the most compact spaces.",
            c
          ),
          icon: "/images/deep-icon1.png",
          width: 86,
          height: 86,
        },
        {
          title: "Safety",
          text: "Cleaners are screened before they enter a unit. We follow building check-in procedures and treat furniture, finishes, and belongings with care.",
          icon: "/images/deep-icon2.png",
          width: 82,
          height: 82,
        },
        {
          title: "On-time",
          text: t(
            "In addition, we are committed to arriving on time and completing our apartment and condo cleaning services within your building’s access windows. We will work with you to create a schedule that fits your needs in {city}.",
            c
          ),
          icon: "/images/deep-icon3.png",
          width: 88,
          height: 88,
        },
        {
          title: "Results",
          text: t(
            "At Ivy Cleans, we don’t consider the job done until your apartment or condo meets our standards of cleanliness in {city}. We take pride in the quality of our work and will always strive to exceed your expectations. If you are not satisfied with our services, we will work with you to make it right.",
            c
          ),
          icon: "/images/deep-icon4.png",
          width: 88,
          height: 88,
        },
      ],
      closing: t(
        "If your {city} apartment or condo needs kitchens, baths, floors, and glass cleaned on a schedule that fits the building, book with Ivy Cleans.",
        c
      ),
      contact:
        "Contact us today to schedule your apartment or condo cleaning appointment and experience the benefits of a cleaning service built for your building.",
    },
  };
}
