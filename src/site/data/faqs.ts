import type { CityContent } from '@/server/content/types'
import { isMinneapolis } from './clone-city'

export type Faq = { q: string; a: string };

/** Minneapolis keeps the live clone FAQ copy. */
export const faqs: Faq[] = [
  { q: "What types of services are available for household cleaning purposes?", a: "Our selection of cleaning services is extensive, encompassing general household cleaning, thorough cleaning, relocation-related cleaning, as well as home organization." },
  { q: "What is the pricing structure for your residential cleaning services?", a: "The rates we offer are flexible and are determined by factors such as the size and condition of your residence, alongside the specific services you require. We offer complimentary estimates and are more than willing to provide you with a personalized quote that caters to your individual needs." },
  { q: "What does your maid service encompass?", a: "Our house cleaning service encompasses overall tidying within all areas, including the removal of dust, vacuuming, and floor polishing. We do not offer standalone window cleaning or carpet cleaning; reachable interior glass is wiped as part of a house clean." },
  { q: "What is the recommended frequency for booking home cleaning services?", a: "The frequency at which you would like your home to be cleaned relies on your specific requirements and personal inclinations. Certain individuals opt for weekly or bi-weekly cleanings, while others prefer monthly or one-time arrangements." },
  { q: "What does the term “deep cleaning service” refer to?", a: "A comprehensive cleaning service is an extensive cleansing of your residence that surpasses routine cleaning. It encompasses the sanitization and purification of all surfaces, meticulous attention to baseboards and blinds, as well as the cleaning of interior windows and other intricate details that are not typically addressed during regular upkeep." },
  { q: "What does your move-out cleaning service encompass?", a: "Our move-out cleaning package encompasses a comprehensive cleaning of every room, encompassing both the interiors and exteriors of bathrooms, kitchens, and bedrooms. Our objective is to restore the house to its original state of cleanliness when it was initially constructed." },
  { q: "What does your home organization services encompass?", a: "Our range of home organization services entails the decluttering, rearranging, and organizing of both your living areas and storage spaces. We collaborate extensively with our clients to establish living spaces that are both practical and aesthetically appealing." },
  { q: "What is the process for scheduling your services?", a: "To secure our services, you have the option of reaching out to us via telephone or email. Alternatively, you may select a tailored service to accommodate your specific requirements at this location:. We will collaborate with you to arrange a cleaning appointment that aligns with your schedule." },
  { q: "Are disinfection services offered by your company?", a: "Certainly, we offer disinfection services. Our team will employ high-quality products to ensure thorough sanitization and disinfection of every area and surface within the premises, encompassing bathrooms, kitchens, and bedrooms." },
  { q: "What is the procedure for managing payment?", a: "We authorize a range of payment methods, such as debit cards and all forms credit cards. Full payment is only required after the completion of the service." },
];

const sharedFaqs: Faq[] = [
  { q: "What house cleaning services can I book?", a: "You can book standard, deep, move-out, apartment, Airbnb, post-construction, and pre-listing cleaning. Each service has its own page with what that visit covers." },
  { q: "How is house cleaning priced?", a: "The quote depends on the size and condition of the home and the visit you need. Estimates are free, and we do not publish a fixed price list." },
  { q: "What does a standard house cleaning cover?", a: "A standard visit covers dusting, vacuuming, mopping, and cleaning kitchens and baths. We do not offer standalone window cleaning or carpet cleaning; reachable interior glass is wiped as part of a house clean." },
  { q: "How often should I book house cleaning?", a: "Weekly, biweekly, monthly, or one-time visits all work. Pick the schedule that matches how the home is used." },
  { q: "What does a deep cleaning visit cover?", a: "A deep clean goes past a regular visit. We wipe baseboards, blinds, vents, and interior glass, and we clean buildup that routine upkeep leaves behind." },
  { q: "What does move-out cleaning cover?", a: "Move-out cleaning covers every room, including the insides of kitchen and bath surfaces, so the home is ready for the next occupant or a walkthrough." },
  { q: "Do you offer home organization?", a: "Ask when you request a quote. We can talk through decluttering and organizing living areas and storage if that is part of the visit you need." },
  { q: "How do I schedule a cleaning?", a: "Call, email, or use the booking form. We will set a visit that fits the home and your calendar." },
  { q: "Do you disinfect surfaces?", a: "Yes. We clean and disinfect kitchens, baths, and other high-touch surfaces as part of the visit you book." },
  { q: "How do I pay?", a: "We take debit and credit cards. Payment is due after the visit is finished." },
];

export function faqsFor(c: Pick<CityContent, 'city'>): Faq[] {
  return isMinneapolis(c) ? faqs : sharedFaqs
}
