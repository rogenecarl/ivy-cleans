// /faq data from faq.html (accordion 664764d in section 0a61e2d): 5 pairs, cross-checked with faq-content-dump.txt lines 32-36.
// Separate from src/site/data/faqs.ts (the front page's 10).

import type { CityContent } from "@/server/content/types";
import { t } from "@/server/content/interpolate";
import { isMinneapolis } from "./clone-city";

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
