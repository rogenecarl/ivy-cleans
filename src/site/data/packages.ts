import type { CityContent } from '@/server/content/types'
import { cityHref, t } from '@/server/content/interpolate'
import { serviceBySlug, type ServiceSlug } from './services/registry'
import { isMinneapolis } from './clone-city'

export type Pkg = { title: string; text: string; icon: string; href: string };

// Exactly the seven registered services, titled as the registry names them and linked to their pages.
function card(slug: ServiceSlug, text: string, icon: string, c: CityContent): Pkg {
  const entry = serviceBySlug(slug)
  if (entry === undefined) throw new Error(`packages: "${slug}" is not a registered service`)
  return { title: entry.name, text, icon, href: cityHref(c, `/services/${slug}`) }
}

export type PackagesData = {
  packagesIntro: string;
  packages: Pkg[];
};

const CLONE_CARDS: [ServiceSlug, string, string][] = [
  ["standard-cleaning", "Maintaining frequently used sections of your household ensures a worry-free living experience. Choose between scheduling one-time, bi-weekly, or monthly services!", "/images/icon1.png"],
  ["deep-cleaning", "A comprehensive sanitation of your residence, encompassing inaccessible regions such as beneath furniture and appliances, as well as baseboards and window sills.", "/images/icon6.png"],
  ["move-in-move-out-cleaning", "A comprehensive cleaning service that covers all areas of the home, from top to bottom, including activities such as dusting, vacuuming, and disinfecting surfaces in order to ready the residence for its new occupants.", "/images/icon2.png"],
  ["apartment-cleaning", "Efficient and comprehensive cleaning service designed specifically for condominiums, ensuring every room is meticulously cleaned, from living areas to bedrooms and kitchens.", "/images/icon7.png"],
  ["airbnb-cleaning", "A specialized cleaning service designed specifically for the maintenance of temporary accommodations, which includes tasks such as handling laundry, restocking supplies, and guaranteeing excellent guest reviews.", "/images/icon3.png"],
  ["post-construction-cleaning", "A cleaning process that entails the elimination of dust, debris, and other construction materials following a renovation or construction endeavor.", "/images/icon4.png"],
  ["pre-listing-cleaning", "A detailed cleaning that prepares a home for photos, showings, and open houses, so that it makes its best first impression on buyers from the very first walk-through.", "/images/icon8.png"],
]

const SHARED_CARDS: [ServiceSlug, string, string][] = [
  ["standard-cleaning", "A recurring visit for kitchens, baths, floors, and the rooms you use every day. Book one-time, biweekly, or monthly.", "/images/icon1.png"],
  ["deep-cleaning", "A longer visit that covers baseboards, vents, grout, and the buildup a regular clean leaves behind.", "/images/icon6.png"],
  ["move-in-move-out-cleaning", "A top-to-bottom clean after the furniture is out, so the home is ready for the next occupant or a walkthrough.", "/images/icon2.png"],
  ["apartment-cleaning", "Apartment and condo cleaning scaled to smaller floor plans, building access hours, and shared hallways.", "/images/icon7.png"],
  ["airbnb-cleaning", "Turnover cleaning between guests, including linens, restocking the supplies you provide, and a reset of kitchens and baths.", "/images/icon3.png"],
  ["post-construction-cleaning", "Dust, debris, and residue left after a renovation or build, cleared from surfaces, floors, and fixtures.", "/images/icon4.png"],
  ["pre-listing-cleaning", "A detailed clean before photos, showings, and open houses, so the rooms hold up to a walkthrough and a camera.", "/images/icon8.png"],
]

export function packagesData(c: CityContent): PackagesData {
  const clone = isMinneapolis(c)
  return {
    packagesIntro: clone
      ? t("Under this section, we provide different types of cleaning services in {city}. Our services include residential cleaning, commercial cleaning, office cleaning, and more. Our team of professional cleaners is experienced in handling any type of cleaning job, no matter how big or small. We use high-quality cleaning products and equipment to ensure the best possible results for our clients. Our team is also flexible, and we work around our client’s schedules to provide cleaning services at a time that is convenient for them.", c)
      : t("Ivy Cleans offers recurring, deep, and move-out house cleaning in {city}. Pick a package below, or compare Basic, Deep, and Moving visits on the packages page. Quotes are free. We do not publish a fixed price list.", c),

    packages: (clone ? CLONE_CARDS : SHARED_CARDS).map(([slug, text, icon]) => card(slug, text, icon, c)),
  };
}
