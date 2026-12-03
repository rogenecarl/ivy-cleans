"use client";

import { useState } from "react";
import { submitApplicationAction } from "@/app/(sites)/[city]/actions";
import type { RecruitFormField } from "@/site/data/recruiting";

// The cleaner application and the partner request share this form. Fields arrive as plain data from the server page.
const SELECT_ARROW: React.CSSProperties = {
  appearance: "none",
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 11 7'%3E%3Cpath fill='%23000' d='M0 0h11L5.5 7z'/%3E%3C/svg%3E\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  backgroundSize: "11px 7px",
};

type Copy = { submit: string; done: string; error: string; rateLimited: string; closed: string };

export default function RecruitForm({
  kind,
  cityKey,
  pageSlug,
  fields,
  copy,
  phone,
  phoneHref,
}: {
  kind: "provider" | "partner";
  cityKey: string;
  pageSlug: string;
  fields: RecruitFormField[];
  copy: Copy;
  phone: string;
  phoneHref: string;
}) {
  const [state, setState] = useState<"idle" | "pending" | "done" | "error" | "rate-limit" | "closed">("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const labelClass = "block pb-[8px] text-[1.5rem] leading-[1.25em] font-semibold text-white";
  const fieldBase =
    "block w-full min-h-[47px] rounded-[4px] border-0 bg-white px-[16px] py-[6px] text-[1.6rem] leading-[1.3em] text-black";

  if (state === "done") {
    return (
      <div role="status" className="rounded-[6px] bg-white p-[2.4rem] text-center text-[1.7rem] leading-[1.5em] text-[#1b1f23]">
        {copy.done}
      </div>
    );
  }

  return (
    <form
      aria-label={kind === "provider" ? "Cleaning provider application" : "Partner business request"}
      className="-mx-[0.75rem] flex flex-wrap items-start"
      onSubmit={async (e) => {
        e.preventDefault();
        if (state === "pending") return;
        setState("pending");
        setFieldErrors({});
        const data = new FormData(e.currentTarget);
        // campaign parameters ride along so results can be reported per source
        const params = new URLSearchParams(window.location.search);
        for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
          const value = params.get(key);
          if (value) data.set(key, value);
        }
        const outcome = await submitApplicationAction(kind, cityKey, pageSlug, data);
        if (outcome.ok) return setState("done");
        if (outcome.error === "validation") {
          setFieldErrors(outcome.fieldErrors);
          return setState("idle");
        }
        setState(outcome.error === "rate-limit" ? "rate-limit" : outcome.error === "closed" ? "closed" : "error");
      }}
    >
      {fields.map((field) => {
        const id = `${kind}-${field.name}`;
        return (
          <div key={field.name} className={`mb-[2rem] w-full px-[0.75rem] ${field.half ? "md:w-1/2" : ""}`}>
            <label htmlFor={id} className={labelClass}>
              {field.label}
              {!field.required && <span className="font-normal"> (optional)</span>}
            </label>
            {field.type === "select" ? (
              <select id={id} name={field.name} required={field.required} defaultValue="" className={`${fieldBase} pr-[30px]`} style={SELECT_ARROW}>
                <option value="" disabled>
                  Choose one
                </option>
                {field.options?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={id}
                name={field.name}
                type={field.type}
                required={field.required}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                {...field.limits}
                {...(field.type === "number" ? { step: 1 } : {})}
                className={fieldBase}
              />
            )}
            {fieldErrors[field.name] && (
              <p className="mt-[0.5rem] rounded-[3px] bg-white/90 px-[0.8rem] py-[0.3rem] text-[1.4rem] text-rust">{fieldErrors[field.name]}</p>
            )}
          </div>
        );
      })}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${kind}-website_url`}>Leave this field empty</label>
        <input id={`${kind}-website_url`} name="website_url" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {(state === "error" || state === "rate-limit" || state === "closed") && (
        <p role="alert" className="mx-[0.75rem] mb-[1.6rem] w-full rounded-[4px] bg-white p-[1.2rem] text-[1.5rem] text-rust">
          {state === "rate-limit" ? copy.rateLimited : state === "closed" ? copy.closed : (
            <>
              {copy.error} <a href={phoneHref} className="font-semibold underline">{phone}</a>.
            </>
          )}
        </p>
      )}
      <div className="w-full px-[0.75rem]">
        <button
          type="submit"
          disabled={state === "pending"}
          className={`border-rust bg-rust hover:text-rust block min-h-[44px] w-full rounded-[5px] border px-[2.4rem] py-[1.1rem] text-[1.8rem] leading-[1.2em] font-bold text-white uppercase transition-colors hover:bg-white${state === "pending" ? " opacity-70" : ""}`}
        >
          {state === "pending" ? "Sending…" : copy.submit}
        </button>
      </div>
    </form>
  );
}
