import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { photos } from "@/app/_homeComponents/photos";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { formatAn, istorieDescriereAsHtml, type IstorieEntry } from "@/lib/istorie";
import { getIstorieEntries } from "@/lib/istorie-data";

export const metadata: Metadata = {
  title: "Istorie",
  description: "Cronologia Clubului Speologic Cristal Oradea.",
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
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <section className="relative mx-3 min-h-[620px] overflow-hidden rounded-[1.75rem] bg-[#253026] text-white sm:mx-5 sm:min-h-[680px] sm:rounded-[2.25rem] lg:mx-7" aria-labelledby="istorie-heading">
          <PlaceholderImage src={photos.caverSilhouette} tone="forest" priority alt="Siluetă de explorator într-o peșteră" className="absolute inset-0 size-full" sizes="100vw" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,25,21,.85)_0%,rgba(18,25,21,.45)_70%,rgba(18,25,21,.25)_100%)]" />
          <div className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-between px-6 pb-9 pt-32 sm:min-h-[680px] sm:px-10 sm:pb-12 sm:pt-40 lg:px-14">
            <div>
              <p data-hero-reveal className="text-xs font-bold uppercase tracking-[.22em] text-[#e2e3ba]">Club Speologic Cristal · Oradea</p>
              <h1 data-hero-reveal id="istorie-heading" className="mt-7 max-w-[11ch] text-[clamp(3.8rem,9vw,8.5rem)] font-semibold leading-[.9] tracking-[-.08em]">Urmele noastre<span className="text-[#dfe4b2]">.</span></h1>
              <p data-hero-reveal className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-xl">O cronologie a oamenilor, întâlnirilor și descoperirilor care au construit clubul.</p>
              <a data-hero-reveal href="#cronologie" className="mt-9 inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#283025] transition hover:bg-[#e3e7c0]">Parcurge cronologia <span aria-hidden className="ml-5">↘</span></a>
            </div>
            <div data-hero-reveal className="flex items-center justify-between gap-4 border-t border-white/30 pt-5 text-xs font-semibold uppercase tracking-[.16em] text-white/80"><span>Din arhiva clubului</span><span aria-hidden>↓</span></div>
          </div>
        </section>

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
