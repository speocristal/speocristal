import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../_homeComponents";
import { getNoutatiEntries } from "@/lib/noutati";

export const metadata: Metadata = {
  title: "Noutăți",
  description: "Ultimele noutăți de la Clubul Speologic Cristal Oradea.",
};

const dateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function NoutatiPage() {
  const noutati = await getNoutatiEntries();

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

        {noutati.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
            În curând vor apărea noutăți aici.
          </p>
        ) : (
          <div className="mt-12 space-y-8">
            {noutati.map((noutate) => (
              <article
                key={noutate.id}
                className="rounded-2xl border border-ink-900/10 bg-paper-50 p-6 sm:p-8"
              >
                <time
                  dateTime={noutate.created_at}
                  className="text-sm text-ink-500"
                >
                  {dateFormatter.format(new Date(noutate.created_at))}
                </time>
                <h2 className="mt-2 font-display text-2xl leading-tight text-ink-900 sm:text-3xl">
                  {noutate.titlu}
                </h2>
                <div className="mt-4 whitespace-pre-line text-base leading-7 text-ink-600">
                  {noutate.descriere}
                </div>
              </article>
            ))}
          </div>
        )}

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
