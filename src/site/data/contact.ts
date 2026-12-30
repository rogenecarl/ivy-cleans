// Verbatim from contact.html and contact-content-dump.txt.

import type { CityContent } from '@/server/content/types'
import { realAddress, t } from '@/server/content/interpolate'
import { mapSrc, mapTitle } from "./maps";
import { CONTACT_FIELDS, browserLimits, type BrowserLimits } from "@/server/leads/schema";
import { isMinneapolis } from "./clone-city";

export type ContactField =
  | {
      kind: "text" | "email";
      label: string;
      id: string;
      placeholder: string;
      required: boolean;
      limits: BrowserLimits;
    }
  | {
      kind: "select";
      label: string;
      id: string;
      options: string[];
      required: boolean;
      limits: BrowserLimits;
    }
  | {
      kind: "textarea";
      label: string;
      id: string;
      placeholder: string;
      rows: number;
      required: boolean;
      limits: BrowserLimits;
    };

export type ContactData = {
  contactMeta: { title: string; description: string };
  contactHeader: { overline: string; h2a: string; h2b: string; intro: string };
  contactFields: ContactField[];
  contactSubmitLabel: string;
  contactMap: { src: string; title: string };
  contactInfo: {
    locationHeading: string;
    /** Absent when the city has no real address — render nothing. */
    address?: string;
    hoursHeading: string;
    hours: string[];
    location2Heading: string;
    phone: string;
    phoneHref: string;
    email: string;
  };
  contactResult: {
    successHeading: string;
    successBody: string;
    errorHeading: string;
    errorBody: string;
  };
};

export function contactData(c: CityContent): ContactData {
  return {
    // our SEO copy, not the live page's city-less "Contact - Ivy Cleans"
    contactMeta: {
      title: isMinneapolis(c)
        ? t("Contact Ivy Cleans | House Cleaning in {city}, {state}", c)
        : t("House Cleaning Contact in {city}, {state} | Ivy Cleans", c),
      description: t(
        "Call or message Ivy Cleans in {city}, {state} about house cleaning. We try to answer every enquiry within 24 hours on business days. Send a note anytime.",
        c,
      ),
    },

    contactHeader: {
      overline: "GET IN TOUCH WITH OUR TEAM",
      h2a: isMinneapolis(c)
        ? t("Contact Ivy Cleans in {city}, {state}", c)
        : t("House Cleaning Contact in {city}, {state}", c),
      h2b: "We would love to hear from you!",
      intro:
        "Give us a call, we try to answer all enquiries within 24 hours on business days.",
    },

    // contact.html form 30bda89, fields verbatim; WP hidden fields omitted. Limits from the server's rules.
    contactFields: withLimits([
      {
        kind: "text",
        label: "Name",
        id: "form-field-name",
        placeholder: "Your Name",
        required: false,
      },
      {
        kind: "email",
        label: "Email",
        id: "form-field-email",
        placeholder: "Email",
        required: true,
      },
      {
        kind: "text",
        label: "Phone Number",
        id: "form-field-field_66433ea",
        placeholder: "(777) 777-7777",
        required: false,
      },
      {
        kind: "select",
        label: "Are You Looking For Help With A Cleaning Project?",
        id: "form-field-message",
        options: ["-", "Yes", "No"],
        required: true,
      },
      {
        kind: "textarea",
        label: "How Can We Help?",
        id: "form-field-field_45db7dd",
        placeholder: "Give us some more details on how we can help.",
        rows: 4,
        required: false,
      },
    ]),

    contactSubmitLabel: "Send",

    // contact.html map widget 8472915; src from CityContent.maps.contact
    contactMap: {
      src: mapSrc(c, "contact") ?? "",
      title: mapTitle(c, "ivy cleans"),
    },

    contactInfo: {
      locationHeading: "Location",
      // contactAddress is the live "Suite 208" variant, distinct from the footer's — keep both
      // undefined without a real address: render nothing, never the placeholder
      address: realAddress(c.contactAddress ?? c.address),
      hoursHeading: "Hours",
      // contact.html df404d9: three lines split by <br />, en dashes
      hours: isMinneapolis(c)
        ? ["Mon-Fri: 8:00 AM – 5:00 PM", "Sat: 8:00 AM – 5:00 PM", "Sun: 8:00 AM – 5:00 PM"]
        : ["Mon-Fri: 8:00 AM to 5:00 PM", "Sat: 8:00 AM to 5:00 PM", "Sun: 8:00 AM to 5:00 PM"],
      // live repeats the "Location" heading over phone/email; kept
      location2Heading: "Location",
      // contact.html 7416574: phone / email split by <br />
      phone: c.phone,
      phoneHref: c.phoneHref,
      email: "Support@ivycleans.com",
    },

    // our copy for the post-submit state; literal U+2019 since these render as JSX expressions
    contactResult: {
      successHeading: "Thanks, we’ve got your message.",
      successBody: "We try to answer all enquiries within 24 hours on business days.",
      errorHeading: "Something went wrong.",
      errorBody: "Please call us instead and we’ll get straight to it.",
    },
  };
}

/** The submitted `name` of a contact field, built from its id the way ContactFormDisplay renders it. */
export function contactFieldName(id: string): string {
  return `form_fields[${id.replace("form-field-", "")}]`;
}

// Omit per member, so each field shape keeps its own keys
type Unlimited = ContactField extends infer F ? (F extends unknown ? Omit<F, "limits"> : never) : never;

function withLimits(fields: Unlimited[]): ContactField[] {
  return fields.map((f) => {
    const rule = CONTACT_FIELDS.find((r) => r.name === contactFieldName(f.id));
    return { ...f, limits: rule ? browserLimits(rule) : {} } as ContactField;
  });
}
