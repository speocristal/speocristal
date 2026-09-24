import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../_homeComponents";
import {
  noutateCover,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
  type NoutateEntry,
} from "@/lib/noutati";
import { getNoutatiEntries } from "@/lib/noutati-data";

export const metadata: Metadata = {
  title: "Noutăți",
  description: "Ultimele noutăți de la Clubul Speologic Cristal Oradea.",
};

// Servită din cache; regenerată la salvare din admin (revalidatePath) sau o dată pe oră.
export const revalidate = 3600;

export default async function NoutatiPage() {
  let noutati: NoutateEntry[] = [];
  let loadError: string | null = null;

  try {
    noutati = await getNoutatiEntries();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main
        id="continut"
        className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32"
      >
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">
          Actualizări
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-6xl">
          Noutăți
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink-600 sm:text-lg">
          Ultimele știri și actualizări de la clubul nostru.
        </p>

        {loadError ? (
          <div className="mt-12">
            <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-900">
              Nu s-au putut încărca noutățile. Încearcă din nou mai târziu.
            </p>
            {process.env.NODE_ENV !== "production" ? (
              <p className="mt-4 text-sm text-ink-600">{loadError}</p>
            ) : null}
          </div>
        ) : noutati.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
            În curând vor apărea noutăți aici.
          </p>
        ) : (
          <ul className="mt-12 grid gap-5 sm:grid-cols-2">
            {noutati.map((noutate) => {
              const data = noutateDataAfisata(noutate);
              const cover = noutateCover(noutate);

              return (
                <li key={noutate.id} className="flex">
                  <Link
                    href={noutatePublicPath(noutate)}
                    className="group flex w-full flex-col overflow-hidden rounded-2xl bg-paper-50 shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-900"
                  >
                    {cover ? (
                      <div className="aspect-[16/9] overflow-hidden bg-ink-900/5">
                        {/* eslint-disable-next-line @next/next/no-img-element -- dimensiuni necunoscute, imagine din storage */}
                        <img
                          src={cover}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : null}
                    <article className="flex flex-1 flex-col p-6 sm:p-7">
                      <time
                        dateTime={data.toISOString().slice(0, 10)}
                        className="text-sm text-ink-500"
                      >
                        {noutateDateFormatter.format(data)}
                      </time>
                      <h2 className="mt-3 font-display text-2xl leading-tight text-ink-900">
                        {noutate.titlu}
                      </h2>
                      <p className="mt-3 flex-1 text-base leading-7 text-ink-600">
                        {noutateExcerpt(noutate)}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-900">
                        Citește
                        <span
                          aria-hidden
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </span>
                    </article>
                  </Link>
                </li>
              );
            })}
          </ul>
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
