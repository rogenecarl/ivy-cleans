// Verbatim from book-now.html, with book.html's lead-in above the form (/book was merged into /book-now). The service
// choices follow the services menu instead of the live page's four.
// Live quirks kept: the address field's placeholder is "Message", and field 5 opens on a blank option (an empty value,
// so `required` refuses it).

import type { CityContent } from "@/server/content/types";
import { cityHref, t } from "@/server/content/interpolate";
import { allServices } from "./services/registry";
import { isAustin, isBowie, isMinneapolis } from "./clone-city";
import { BOOKING_FIELDS, browserLimits, type BrowserLimits } from "@/server/leads/schema";

export type BookField =
  | {
      kind: "select";
      label: string;
      id: string;
      name: string;
      required: boolean;
      limits: BrowserLimits;
      options: { value: string; label: string }[];
    }
  | {
      kind: "number" | "text" | "email" | "tel";
      label: string;
      id: string;
      name: string;
      required: boolean;
      limits: BrowserLimits;
      placeholder: string;
    };

export type BookAfterQuote = {
  heading: string;
  body: string;
  faqHref: string;
  faqLabel: string;
  contactHref: string;
  contactLabel: string;
};

export type BookData = {
  bookNowMeta: { title: string; description: string };
  bookLeadIn: {
    heading: string;
    intro: string;
    callPrompt: string;
    hours: string;
    phone: string;
    phoneHref: string;
  };
  bookFields: BookField[];
  bookSubmitLabel: string;
  afterQuote: BookAfterQuote | null;
  comingSoon: {
    heading: string;
    body: string;
    phone: string;
    phoneHref: string;
    email: string;
    emailHref: string;
    successHeading: string;
    successBody: string;
    errorHeading: string;
  };
};

export function bookData(c: CityContent): BookData {
  const austin = isAustin(c);
  const bowie = isBowie(c);
  const clone = isMinneapolis(c);
  return {
    // our SEO copy, not the live pages' ("Book Now - Ivy Cleans" with no description, "Book - Ivy Cleans")
    bookNowMeta: {
      title: t("Book House Cleaning in {city}, {state} | Ivy Cleans", c),
      description: t(
        "Book a house cleaning with Ivy Cleans in {city}, {state}. Fill in the short form and we’ll send a free quote for the visit your home needs.",
        c,
      ),
    },
    // lead-in above the form, from book.html:319-323 (widgets 6d970af1 / 30422d1e)
    bookLeadIn: {
      heading: "A Couple of Questions For Your FREE Quote!",
      intro: "You’re just 3 steps away from a clean house!",
      callPrompt: "Prefer To Call? Sure!",
      hours: clone ? "We’re Available Monday-Friday 7 am-7 pm" : "We’re available 8:00 AM to 5:00 PM daily",
      phone: c.phoneDisplay,
      phoneHref: c.phoneHref,
    },

    // the 10 fields in live order; limits come from the server's rules so the browser checks the same thing
    bookFields: withLimits([
      {
        kind: "select",
        label: clone ? "What Type of Service Are Your Looking For?" : "What type of service are you looking for?",
        id: "form-field-email",
        name: "form_fields[email]",
        required: true,
        // the services menu, so a customer can name every service the site offers; Recurring is a visit plan, not a page
        options: [
          ...allServices().map((s) => ({ value: s.name, label: s.name })),
          {
            value: "Recurring Cleaning",
            label: "Recurring Cleaning (Standard + Additional Discounts)",
          },
        ],
      },
      {
        kind: "select",
        label: clone ? "How Would Your Describe Your Home Right Now?" : "How would you describe your home right now?",
        id: "form-field-field_22aa910",
        name: "form_fields[field_22aa910]",
        required: true,
        options: [
          {
            value: "Slightly Dirty",
            label: "Slightly Dirty (Nothing crazy)",
          },
          {
            value: "Pretty Dirty",
            label:
              "Pretty Dirty (It’s been awhile since we cleaned, it’s pretty dirty)",
          },
          {
            value: austin ? "Very Dirty" : "Very Diry",
            label: bowie
              ? "Very Dirty (The home needs a thorough reset)"
              : "Very Dirty (It’s a nightmare, please save me)",
          },
        ],
      },
      {
        kind: "number",
        label: "How Many Bedrooms?",
        id: "form-field-field_c4cfac1",
        name: "form_fields[field_c4cfac1]",
        required: true,
        placeholder: "ex. 3",
      },
      {
        kind: "number",
        label: "How Many Bathrooms?",
        id: "form-field-field_caacb3a",
        name: "form_fields[field_caacb3a]",
        required: true,
        placeholder: "ex. 2",
      },
      {
        kind: "select",
        label: austin ? "How soon are you looking to have this cleaned?" : "How Soon Are You Looking To Have This Cleaned?",
        id: "form-field-message",
        name: "form_fields[message]",
        required: true,
        options: [
          { value: "", label: " " },
          { value: "ASAP (It’s an emergency)", label: "ASAP (It’s an emergency)" },
          { value: "Sometime this week", label: "Sometime this week" },
          { value: "Sometime next week", label: "Sometime next week" },
          { value: "No Rush", label: "No Rush" },
          {
            value: "Not Sure (Just price shopping right now)",
            label: "Not Sure (Just price shopping right now)",
          },
        ],
      },
      {
        kind: "text",
        label: austin ? "What is the address of the property?" : "What’s the Address of the Property?",
        id: "form-field-field_1872bc3",
        name: "form_fields[field_1872bc3]",
        required: true,
        placeholder: austin ? "Street address" : "Message",
      },
      {
        kind: "text",
        label: "Full Name",
        id: "form-field-name",
        name: "form_fields[name]",
        required: true,
        placeholder: "Full Name",
      },
      {
        kind: "email",
        label: "Email Address",
        id: "form-field-field_ca2243e",
        name: "form_fields[field_ca2243e]",
        required: true,
        placeholder: "example@gmail.com",
      },
      {
        kind: "tel",
        label: "Phone Number",
        id: "form-field-field_deeaf01",
        name: "form_fields[field_deeaf01]",
        required: true,
        placeholder: "777-777-7777",
      },
      {
        kind: "select",
        label: austin ? "How would you prefer to be contacted?" : "How Would You Prefer To Be Contacted?",
        id: "form-field-field_1abcd81",
        name: "form_fields[field_1abcd81]",
        required: true,
        options: [
          { value: "Call Me", label: "Call Me" },
          { value: "Text Me", label: "Text Me" },
          { value: "Email Me", label: "Email Me" },
          { value: "It’s all the same to me", label: "It’s all the same to me" },
        ],
      },
    ]),

    // live: `<span class="elementor-button-text">Claim </span>`, trailing space dropped
    bookSubmitLabel: austin ? "Request a quote" : "Claim",

    afterQuote: austin
      ? {
          heading: "What happens after you request a quote",
          body: "The form asks for bedrooms, bathrooms, home type, current condition, pets, and the visit you want. We send a free quote. You can be home or away for the cleaning. Payment is by card after the visit.",
          faqHref: cityHref(c, "/faq"),
          faqLabel: "Read the Austin house cleaning FAQ",
          contactHref: cityHref(c, "/contact"),
          contactLabel: "Call or message Ivy Cleans Austin",
        }
      : null,

    // our copy for the post-submit state
    comingSoon: {
      // heading/body are not rendered on any path today; kept as approved copy
      heading: "Online booking is coming soon!",
      body: t(
        "In the meantime, call us at {phone} or email Support@ivycleans.com.",
        c,
      ),
      phone: c.phone,
      phoneHref: c.phoneHref,
      email: "Support@ivycleans.com",
      emailHref: "mailto:Support@ivycleans.com",
      successHeading: "Thanks, we’ve got your request.",
      successBody: "Someone from our team will be in touch shortly.",
      // the failure heading, same words as contact.ts
      errorHeading: "Something went wrong.",
    },
  };
}

// Omit per member, so each field shape keeps its own keys
type Unlimited = BookField extends infer F ? (F extends unknown ? Omit<F, "limits"> : never) : never;

function withLimits(fields: Unlimited[]): BookField[] {
  return fields.map((f) => {
    const rule = BOOKING_FIELDS.find((r) => r.name === f.name);
    return { ...f, limits: rule ? browserLimits(rule) : {} } as BookField;
  });
}
