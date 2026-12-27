// /faq data from faq.html (accordion 664764d in section 0a61e2d): 5 pairs, cross-checked with faq-content-dump.txt lines 32-36.
// Separate from src/site/data/faqs.ts (the front page's 10).

import type { CityContent } from "@/server/content/types";
import { t } from "@/server/content/interpolate";
import { isAlexandria, isAustin, isBowie, isMinneapolis } from "./clone-city";

// our SEO copy, not the live page's (live: "FAQ - Ivy Cleans" / "Do you accept online bookings?")
export const faqPageMeta = (c: CityContent) => ({
  title: t("House Cleaning FAQ in {city}, {state} | Ivy Cleans", c),
  description: isMinneapolis(c)
    ? t(
        "Answers about booking, payment, equipment, and carpet or window cleaning with Ivy Cleans house cleaning in {city}, {state}. See the FAQ, then book.",
        c,
      )
    : t(
        "Answers about booking, payment, equipment, and what a house cleaning visit covers in {city}, {state}. Read the FAQ, then request a quote from Ivy Cleans.",
        c,
      ),
});

export const faqPageHeader = {
  overline: "QUESTIONS", // faq dump line 30
  h2: "Frequently Asked Questions", // faq dump line 31
};

export function faqPageH1(c: CityContent): string {
  return t("House Cleaning FAQ in {city}, {state}", c);
}

export type FaqPageItem = { q: string; a: string };

export const faqPageItems: FaqPageItem[] = [
  {
    q: "Do you accept online bookings?",
    a: "Yes, we do accept online bookings, we are a fully automated and frictionless customer service cleaning provider. Feel free to book online using the Book Now button.",
  },
  {
    q: "Do you take cash?",
    a: "Unfortunately, we do not accept any cash or check payments. We do however accept online payment via debit card or credit card.",
  },
  {
    q: "Do you provide your own equipment?",
    a: "Our cleaners provide all equipment needed to complete services. If you have a specific request, for example, stainless steel fridge shining, we ask that you provide our cleaners with those solutions to help complete the service.",
  },
  {
    q: "How do we pay for the service?",
    a: "Once the cleaning service is completed, payment will be made with the payment details that were collected upon booking. The final invoice will be sent to you directly and payment will be processed afterward.",
  },
  {
    q: "Do you offer carpet cleaning or window cleaning?",
    a: "Unfortunately, we only offer house cleaning services and no niche type services such as carpet cleaning and window cleaning.",
  },
];

const austinFaqPageItems: FaqPageItem[] = [
  {
    q: "How do free quotes work?",
    a: "Quotes are free. We price each home from the bedroom and bathroom count, the home type, the current condition, whether pets live there, and the visit you want. We do not publish a fixed price list. Send the booking form or call (512) 273-3392 and we will reply with a quote.",
  },
  {
    q: "Should the first visit be a standard clean or a deep clean?",
    a: "A standard cleaning keeps kitchens, baths, floors, and reachable surfaces in shape. If baseboards, vents, grout, or shower glass have been left for months, book a deep cleaning as the first visit so the house is reset. After that, recurring standard visits are usually enough.",
  },
  {
    q: "Do you clean homes with pets?",
    a: "Yes. Tell us about dogs, cats, or other pets when you request a quote so we can plan time for hair, tracked-in grit, and the rooms the animals use. We clean homes, condos, and rentals.",
  },
  {
    q: "Do I need to be home during the cleaning?",
    a: "You can be home or away. If you will be out, tell us how the crew should get in when you book. If someone will be home, we work around occupied rooms as we go.",
  },
  {
    q: "Do you bring supplies and equipment?",
    a: "Yes. Our cleaners bring the vacuums, cloths, and products needed for a house cleaning visit. If you want a specific product used on a surface, tell us before the visit and have it ready.",
  },
  {
    q: "When do I pay, and do you take cash?",
    a: "Payment is by debit or credit card after the visit. We do not take cash or checks. The card details collected at booking are charged after the cleaning is finished.",
  },
  {
    q: "Do you offer carpet cleaning or window cleaning?",
    a: "We offer house cleaning only. Standalone carpet cleaning and standalone window cleaning are not part of the visit. Reachable interior glass is wiped as part of a house clean.",
  },
  {
    q: "Which Austin areas do you serve?",
    a: "We clean homes in Austin and nearby towns, including Mueller, Round Rock, Georgetown, Cedar Park, Leander, Pflugerville, Hyde Park, Travis Heights, South Congress, and Tarrytown. Open the areas we serve page for each neighborhood.",
  },
];

const alexandriaFaqPageItems: FaqPageItem[] = [
  {
    q: "How do free quotes work?",
    a: "Quotes are free. We price each home from the bedroom and bathroom count, the home type, the current condition, whether pets live there, and the visit you want. We do not publish a fixed price list. Send the booking form or call (703) 831-2654 and we will reply with a quote.",
  },
  {
    q: "Should the first visit be a standard clean or a deep clean?",
    a: "A standard cleaning keeps kitchens, baths, floors, and reachable surfaces in shape. If baseboards, vents, grout, or shower glass have been left for months, book a deep cleaning as the first visit so the house is reset. After that, recurring standard visits are usually enough.",
  },
  {
    q: "Do you clean homes with pets?",
    a: "Yes. Tell us about dogs, cats, or other pets when you request a quote so we can plan time for hair, tracked-in grit, and the rooms the animals use. We clean homes, condos, and rentals.",
  },
  {
    q: "Do I need to be home during the cleaning?",
    a: "You can be home or away. If you will be out, tell us how the crew should get in when you book. If someone will be home, we work around occupied rooms as we go.",
  },
  {
    q: "Do you bring supplies and equipment?",
    a: "Yes. Our cleaners bring the vacuums, cloths, and products needed for a house cleaning visit. If you want a specific product used on a surface, tell us before the visit and have it ready.",
  },
  {
    q: "When do I pay, and do you take cash?",
    a: "Payment is by debit or credit card after the visit. We do not take cash or checks. The card details collected at booking are charged after the cleaning is finished.",
  },
  {
    q: "Do you offer carpet cleaning or window cleaning?",
    a: "We offer house cleaning only. Standalone carpet cleaning and standalone window cleaning are not part of the visit. Reachable interior glass is wiped as part of a house clean, and we vacuum upholstery in the rooms we clean.",
  },
  {
    q: "What hours are you available?",
    a: "We are available 8:00 AM to 5:00 PM daily. Send the booking form or call and we will confirm a time that fits the home.",
  },
  {
    q: "Which Alexandria areas do you serve?",
    a: "We clean homes in Alexandria and nearby areas, including Old Town, Del Ray, Rosemont, Belle Haven, Mount Vernon, Franconia, Kingstowne, Springfield, and Arlington. Open the areas we serve page for each neighborhood.",
  },
];

const bowieFaqPageItems: FaqPageItem[] = [
  {
    q: "How do free quotes work?",
    a: "Quotes are free. We price each home from the bedroom and bathroom count, the home type, the current condition, whether pets live there, and the visit you want. We do not publish a fixed price list. Send the booking form or call (301) 241-6010 and we will reply with a quote.",
  },
  {
    q: "Should the first visit be a standard clean or a deep clean?",
    a: "A standard cleaning keeps kitchens, baths, floors, and reachable surfaces in shape. If baseboards, vents, grout, or shower glass have been left for months, book a deep cleaning as the first visit so the house is reset. After that, recurring standard visits are usually enough.",
  },
  {
    q: "Do you clean homes with pets?",
    a: "Yes. Tell us about dogs, cats, or other pets when you request a quote so we can plan time for hair, tracked-in grit, and the rooms the animals use. We clean homes, condos, and rentals.",
  },
  {
    q: "Do I need to be home during the cleaning?",
    a: "You can be home or away. If you will be out, tell us how the crew should get in when you book. If someone will be home, we work around occupied rooms as we go.",
  },
  {
    q: "Do you bring supplies and equipment?",
    a: "Yes. Our cleaners bring the vacuums, cloths, and products needed for a house cleaning visit. If you want a specific product used on a surface, tell us before the visit and have it ready.",
  },
  {
    q: "When do I pay, and do you take cash?",
    a: "Payment is by debit or credit card after the visit. We do not take cash or checks. The card details collected at booking are charged after the cleaning is finished.",
  },
  {
    q: "Do you offer carpet cleaning or window cleaning?",
    a: "We offer house cleaning only. Standalone carpet cleaning and standalone window cleaning are not part of the visit. Reachable interior glass is wiped as part of a house clean, and we vacuum upholstery in the rooms we clean.",
  },
  {
    q: "What hours are you available?",
    a: "We are available 8:00 AM to 5:00 PM daily. Send the booking form or call and we will confirm a time that fits the home.",
  },
  {
    q: "Which Bowie areas do you serve?",
    a: "We clean homes in Bowie and nearby areas, including Belair at Bowie, Pointer Ridge, Glenn Dale, Crofton, Woodmore, Old Town Bowie, Fairwood, and Mitchellville. Open the areas we serve page for each neighborhood.",
  },
];

export function faqPageItemsFor(c: CityContent): FaqPageItem[] {
  if (isAustin(c)) return austinFaqPageItems;
  if (isAlexandria(c)) return alexandriaFaqPageItems;
  if (isBowie(c)) return bowieFaqPageItems;
  return faqPageItems;
}
