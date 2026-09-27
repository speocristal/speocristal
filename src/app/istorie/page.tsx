import type { Metadata } from "next";
import Link from "next/link";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { formatAn, istorieDescriereAsHtml, type IstorieEntry } from "@/lib/istorie";
import { getIstorieEntries } from "@/lib/istorie-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("istorie");
  return {
    title: hero.meta_title?.trim() || "Istorie",
    description:
      hero.meta_description?.trim() ||
      "Cronologia Clubului Speologic Cristal Oradea.",
  };
}

// Pagina e servită din cache și regenerată la salvare din admin
// (revalidatePath) sau cel târziu o dată pe oră.
export const revalidate = 3600;

export default async function IstoriePage() {
  let entries: IstorieEntry[] = [];
  let loadError: string | null = null;
  const hero = await getPaginaHero("istorie");

  try {
    entries = await getIstorieEntries();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="istorie" hero={hero} headingId="istorie-heading" />

        <section id="cronologie" className="scroll-mt-28 px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="cronologie-heading">
          <div className="mx-auto max-w-7xl">
            <div data-home-reveal className="mb-14 flex flex-col justify-between gap-5 border-b border-[#cdd2be] pb-8 sm:flex-row sm:items-end">
              <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Istorie vie</p><h2 id="cronologie-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Ani de explorare</h2></div>
              {entries.length > 0 ? <p className="text-sm text-[#687362]">{entries.length} {entries.length === 1 ? "moment" : "momente"} în cronologie</p> : null}
            </div>

            {loadError ? (
              <div role="alert" className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900"><p>Nu s-a putut încărca istoria. Încearcă din nou mai târziu.</p>{process.env.NODE_ENV !== "production" ? <p className="mt-3 text-sm">{loadError}</p> : null}</div>
            ) : entries.length === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">Nu există încă intrări în cronologie.</p>
            ) : (
              <ol className="relative space-y-12 before:absolute before:bottom-0 before:left-[4px] before:top-0 before:w-px before:bg-[#b8c2aa] lg:space-y-20 lg:before:left-[calc(25%+4px)]">
                {entries.map((entry) => {
                  const periodLabel = formatAn(entry.an, entry.an_sfarsit);
                  return (
                    <li key={entry.id} data-home-reveal className="relative grid gap-5 pl-9 lg:grid-cols-[25%_1fr] lg:gap-12 lg:pl-0">
                      <span aria-hidden className="absolute left-0 top-3 size-[9px] rounded-full bg-[#687752] ring-[6px] ring-[#f5f3ed] lg:left-[25%]" />
                      <h3 className="text-3xl font-semibold leading-tight tracking-[-.06em] text-[#485b3e] sm:text-4xl lg:pt-0.5">{periodLabel}</h3>
                      <article className="min-w-0 rounded-[1.75rem] bg-white p-5 shadow-[0_18px_55px_-40px_rgba(27,36,25,.3)] sm:p-8 lg:p-10">
                        {entry.galerie.length > 0 ? <div className="overflow-hidden rounded-[1.25rem]"><NoutateGalerie urls={entry.galerie} titlu={periodLabel} showTitle={false} className="mt-0" /></div> : null}
                        {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
                        <div className={`articol-continut text-base leading-8 text-[#3f4a3c] sm:text-lg ${entry.galerie.length > 0 ? "mt-8" : ""}`} dangerouslySetInnerHTML={{ __html: istorieDescriereAsHtml(entry.descriere) }} />
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
            <Link href="/" className="mt-20 inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi acasă</Link>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
