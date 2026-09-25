import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { Footer, Header } from "../_homeComponents";
import {
  pesteraCover,
  pesteraExcerpt,
  pesteraPublicPath,
  type PesteraEntry,
} from "@/lib/pesteri";
import { getPesteriEntries } from "@/lib/pesteri-data";

export const metadata: Metadata = {
  title: "Peșteri",
  description: "Peșteri explorate și documentate de Clubul Speologic Cristal Oradea.",
};

export const revalidate = 3600;

export default async function PesteriPage() {
  let pesteri: PesteraEntry[] = [];
  let loadError: string | null = null;

  try {
    pesteri = await getPesteriEntries();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="content-main">
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">Subteran</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-6xl">
          Peșteri
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink-600 sm:text-lg">
          Peșteri pe care le-am explorat sau documentat — din Apuseni și nu numai.
        </p>

        {loadError ? (
          <div className="mt-12">
            <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-900">
              Nu s-au putut încărca peșterile. Încearcă din nou mai târziu.
            </p>
            {process.env.NODE_ENV !== "production" ? (
              <p className="mt-4 text-sm text-ink-600">{loadError}</p>
            ) : null}
          </div>
        ) : pesteri.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
            În curând vor apărea peșteri aici.
          </p>
        ) : (
          <ul className="mt-12 grid gap-5 sm:grid-cols-2">
            {pesteri.map((pestera) => {
              const cover = pesteraCover(pestera);

              return (
                <li key={pestera.id} className="flex">
                  <Link
                    href={pesteraPublicPath(pestera)}
                    className="group flex w-full flex-col overflow-hidden rounded-2xl bg-paper-50 shadow-card transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-900"
                  >
                    {cover ? (
                      <div className="aspect-[16/9] overflow-hidden bg-ink-900/5">
                        {/* eslint-disable-next-line @next/next/no-img-element -- storage */}
                        <img
                          src={cover}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : null}
                    <article className="flex flex-1 flex-col p-6 sm:p-7">
                      {pestera.locatie ? (
                        <p className="inline-flex items-center gap-1.5 text-sm text-ink-500">
                          <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                          {pestera.locatie}
                        </p>
                      ) : null}
                      <h2
                        className={`font-display text-2xl leading-tight text-ink-900 ${pestera.locatie ? "mt-2" : ""}`}
                      >
                        {pestera.titlu}
                      </h2>
                      <p className="mt-3 flex-1 text-base leading-7 text-ink-600">
                        {pesteraExcerpt(pestera)}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-900">
                        Detalii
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
