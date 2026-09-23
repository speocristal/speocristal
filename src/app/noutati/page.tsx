import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../_homeComponents";

export const metadata: Metadata = {
  title: "Noutăți",
  description: "Ultimele noutăți de la Clubul Speologic Cristal Oradea.",
};

export default function NoutatiPage() {
  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32">
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">
          Actualizări
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-6xl">
          Noutăți
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink-600 sm:text-lg">
          Ultimele știri și actualizări de la clubul nostru.
        </p>

        <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
          În curând vor apărea noutăți aici.
        </p>

        <p className="mt-16">
          <Link
            href="/"
            className="text-sm text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900 hover:decoration-ink-900"
          >
            ← Înapoi acasă
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
