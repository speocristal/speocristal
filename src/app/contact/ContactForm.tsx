"use client";

import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitContactForm, type ContactFormState } from "./actions";

const inputClass =
  "mt-2 w-full rounded-2xl border border-[#d7dece] bg-[#f8f9f4] px-4 py-3.5 text-base text-[#283025] outline-none transition placeholder:text-[#9aa58b] focus:border-[#687752] focus:bg-white focus:ring-2 focus:ring-[#687752]/20";

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p className="mt-1.5 text-sm text-red-800" role="alert">
      {message}
    </p>
  );
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState<
    ContactFormState,
    FormData
  >(submitContactForm, undefined);

  if (state?.success) {
    return (
      <div
        className="rounded-[1.75rem] border border-[#9cac7e] bg-[#eef1dc] p-8 sm:p-10"
        role="status"
      >
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#667755]">
          Trimis
        </p>
        <h3 className="mt-4 text-2xl font-semibold tracking-[-.04em] text-[#293328] sm:text-3xl">
          Mulțumim pentru mesaj.
        </h3>
        <p className="mt-4 max-w-md text-base leading-7 text-[#4a5648]">
          Te vom contacta la adresa indicată cât de curând putem.
        </p>
      </div>
    );
  }

  const values = state?.values;

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-nume" className="text-sm font-semibold text-[#3f4a3c]">
            Nume
          </label>
          <input
            id="contact-nume"
            name="nume"
            type="text"
            required
            autoComplete="name"
            defaultValue={values?.nume ?? ""}
            className={inputClass}
            aria-invalid={Boolean(state?.fieldErrors?.nume) || undefined}
          />
          <FieldError message={state?.fieldErrors?.nume} />
        </div>

        <div>
          <label htmlFor="contact-email" className="text-sm font-semibold text-[#3f4a3c]">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={values?.email ?? ""}
            className={inputClass}
            aria-invalid={Boolean(state?.fieldErrors?.email) || undefined}
          />
          <FieldError message={state?.fieldErrors?.email} />
        </div>
      </div>

      <div>
        <label htmlFor="contact-mesaj" className="text-sm font-semibold text-[#3f4a3c]">
          Mesaj
        </label>
        <textarea
          id="contact-mesaj"
          name="mesaj"
          required
          rows={6}
          defaultValue={values?.mesaj ?? ""}
          className={`${inputClass} min-h-[11rem] resize-y`}
          aria-invalid={Boolean(state?.fieldErrors?.mesaj) || undefined}
        />
        <FieldError message={state?.fieldErrors?.mesaj} />
      </div>

      {state?.error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900" role="alert">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-13 w-full items-center justify-center gap-5 rounded-full bg-[#293328] px-8 text-sm font-bold text-white transition hover:bg-[#4d6047] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#293328] disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Se trimite…" : "Trimite mesajul"}
        {!pending && <ArrowUpRight aria-hidden className="size-4" />}
      </button>
    </form>
  );
}
