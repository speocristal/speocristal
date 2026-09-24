import type { Metadata } from "next";
import Link from "next/link";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { Footer, Header } from "../_homeComponents";
import { formatAn, istorieDescriereAsHtml, type IstorieEntry } from "@/lib/istorie";
import { getIstorieEntries } from "@/lib/istorie-data";

export const metadata: Metadata = {
  title: "Istorie",
  description: "Cronologia Clubului Speologic Cristal Oradea, din 1980.",
};

// Pagina e servită din cache și regenerată la salvare din admin
// (revalidatePath) sau cel târziu o dată pe oră.
export const revalidate = 3600;

export default async function IstoriePage() {
  let entries: IstorieEntry[] = [];
  let loadError: string | null = null;

  try {
    entries = await getIstorieEntries();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  const last = entries[entries.length - 1];
  const lastYear = last ? (last.an_sfarsit ?? last.an) : null;

  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32">
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">
          Din 1980
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-6xl">
          Istoria Clubului Speologic Cristal
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink-600 sm:text-lg">
          Cronologie a activității clubului, de la întâlnirea din Vadu Crișului
          {lastYear ? ` până în ${lastYear}` : ""}.
        </p>

        {loadError ? (
          <div className="mt-12">
            <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-900">
              Nu s-a putut încărca istoria. Încearcă din nou mai târziu.
            </p>
            {process.env.NODE_ENV !== "production" ? (
              <p className="mt-4 text-sm text-ink-600">{loadError}</p>
            ) : null}
          </div>
        ) : entries.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
            Nu există încă intrări în cronologie.
          </p>
        ) : (
          <ol className="mt-16">
            {entries.map((entry, index) => {
              const periodLabel = formatAn(entry.an, entry.an_sfarsit);

              return (
                <li
                  key={entry.id}
                  className="relative border-l border-ink-900/10 pb-12 pl-8 last:pb-0"
                >
                  <div
                    className="sticky top-20 -ml-8 flex items-center gap-3 border-b border-ink-900/5 bg-paper-100/95 py-3 pl-8 backdrop-blur-sm supports-backdrop-filter:bg-paper-100/85"
                    style={{ zIndex: 20 + index }}
                  >
                    <span
                      aria-hidden
                      className="-ml-[1.625rem] size-3 shrink-0 rounded-full border-2 border-ink-900/15 bg-paper-100"
                    />
                    <h2 className="font-display text-2xl tabular-nums text-ink-900">
                      {periodLabel}
                    </h2>
                  </div>
                  <article className="mt-4 rounded-[1.25rem] bg-paper-50 p-6 shadow-card">
                    {entry.galerie.length > 0 ? (
                      <NoutateGalerie
                        urls={entry.galerie}
                        titlu={periodLabel}
                        showTitle={false}
                        className="mt-5"
                      />
                    ) : null}
                    {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
                    <div
                      className={`articol-continut text-base leading-8 text-ink-700 sm:text-lg ${entry.galerie.length > 0 ? "mt-6" : "mt-4"}`}
                      dangerouslySetInnerHTML={{
                        __html: istorieDescriereAsHtml(entry.descriere),
                      }}
                    />
                  </article>
                </li>
              );
            })}
          </ol>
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
