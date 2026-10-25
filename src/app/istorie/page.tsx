import type { Metadata } from "next";
import Link from "next/link";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import {
  formatAn,
  ISTORIE_PAGE_TITLE,
  istorieDescriereAsHtml,
  type IstorieEntry,
  type IstorieSectiuneIntroRow,
} from "@/lib/istorie";
import { getIstorieEntries, getIstorieIntroSection } from "@/lib/istorie-data";
import { isEmptyNoutateHtml } from "@/lib/noutati-html";
import { optimizeArticolContinutHtml } from "@/lib/public-html-images";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("istorie");
  return {
    title: hero.meta_title?.trim() || ISTORIE_PAGE_TITLE,
    description:
      hero.meta_description?.trim() ||
      "Cronologia Clubului de Speologie Cristal Oradea.",
  };
}

// Pagina e servită din cache și regenerată la salvare din admin
// (revalidatePath) sau cel târziu o dată pe oră.
export const revalidate = 3600;

export default async function IstoriePage() {
  let entries: IstorieEntry[] = [];
  let intro: IstorieSectiuneIntroRow | null = null;
  let loadError: string | null = null;
  const hero = await getPaginaHero("istorie");

  try {
    [entries, intro] = await Promise.all([getIstorieEntries(), getIstorieIntroSection()]);
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  const introHtml =
    intro && !isEmptyNoutateHtml(intro.continut) ? istorieDescriereAsHtml(intro.continut) : "";
  const showIntro =
    intro &&
    Boolean(
      intro.eticheta.trim() ||
        intro.titlu.trim() ||
        !isEmptyNoutateHtml(intro.continut),
    );
  const hasIntroHeading = Boolean(intro?.eticheta.trim() || intro?.titlu.trim());

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="istorie" hero={hero} headingId="istorie-heading" />

        {showIntro && intro ? (
          <section
            id="despre"
            className="scroll-mt-28 border-b border-[#cdd2be] bg-[#e9eddf] px-5 py-16 sm:px-8 sm:py-24 lg:px-12"
            aria-labelledby={intro.titlu.trim() ? "istorie-descriere-heading" : undefined}
          >
            <div className="mx-auto max-w-6xl">
              {hasIntroHeading ? (
                <div data-home-reveal className="relative overflow-hidden rounded-[1.75rem] bg-[#29372c] px-7 py-9 text-white sm:px-10 sm:py-12 lg:px-14 lg:py-14">
                  <CaveBackdrop variant="ceiling" className="-right-12 -top-12 h-80 w-[30rem] text-[#c5d4af] opacity-20 sm:h-96 sm:w-[36rem]" />
                  <div className="relative flex flex-col gap-9 lg:flex-row lg:items-end lg:justify-between lg:gap-14">
                    <div className="min-w-0">
                      {intro.eticheta.trim() ? (
                        <p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#c5d4af]">
                          {intro.eticheta.trim()}
                        </p>
                      ) : null}
                      {intro.titlu.trim() ? (
                        <h2
                          id="istorie-descriere-heading"
                          className={`${intro.eticheta.trim() ? "mt-6" : ""} max-w-[18ch] text-[clamp(2.8rem,5vw,5rem)] font-semibold leading-[.98] tracking-[-.07em] [overflow-wrap:anywhere]`}
                        >
                          {intro.titlu.trim()}
                        </h2>
                      ) : null}
                    </div>
                    <a href="#cronologie" className="inline-flex w-fit shrink-0 items-center gap-4 text-sm font-semibold text-[#dce8c9] transition hover:gap-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                      Descoperă cronologia <span aria-hidden>↘</span>
                    </a>
                  </div>
                </div>
              ) : null}
              {introHtml ? (
                <div data-home-reveal className={`${hasIntroHeading ? "mt-4 sm:mt-5" : ""} min-w-0 rounded-[1.75rem] border border-[#cfd8c6] bg-[#f9faf5] px-7 py-9 sm:px-10 sm:py-12 lg:px-14 lg:py-14`}>
                  <div className="mx-auto w-full">
                    <span aria-hidden className="mb-8 block h-1 w-12 rounded-full bg-[#789268]" />
                    <div
                      className="articol-continut text-[1.05rem] leading-[1.85] text-[#3f4a3c] sm:text-[1.12rem]"
                      dangerouslySetInnerHTML={{
                        __html: optimizeArticolContinutHtml(introHtml),
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        <section id="cronologie" className="scroll-mt-28 px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="cronologie-heading">
          <div className="mx-auto max-w-6xl">
            <div data-home-reveal className="mb-12 flex flex-col justify-between gap-6 sm:mb-16 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Cronologie</p>
                <h2 id="cronologie-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Ani de explorare</h2>
              </div>
              {entries.length > 0 ? (
                <p className="border-l-2 border-[#9cac7e] pl-4 text-sm text-[#687362]">
                  {entries.length} {entries.length === 1 ? "reper" : "repere"} din povestea clubului
                </p>
              ) : null}
            </div>

            {loadError ? (
              <div role="alert" className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900"><p>Nu s-a putut încărca istoria. Încearcă din nou mai târziu.</p>{process.env.NODE_ENV !== "production" ? <p className="mt-3 text-sm">{loadError}</p> : null}</div>
            ) : entries.length === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">Nu există încă intrări în cronologie.</p>
            ) : (
              <ol className="border-b border-[#cdd2be]">
                {entries.map((entry, index) => {
                  const periodLabel = formatAn(entry.an, entry.an_sfarsit);
                  const html = istorieDescriereAsHtml(entry.descriere);
                  const reperNumber = entries.length - index;
                  return (
                    <li key={entry.id} data-home-reveal className="grid gap-7 border-t border-[#cdd2be] py-10 sm:py-14 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
                      <div>
                        <p className="mb-3 text-[10px] font-bold uppercase tracking-[.2em] text-[#7a876d]">Momentul {String(reperNumber).padStart(2, "0")}</p>
                        <h3 className={`${entry.an_sfarsit ? "text-[clamp(2.25rem,3vw,2.75rem)]" : "text-[clamp(2.75rem,5vw,4.5rem)]"} font-semibold leading-none tracking-[-.07em] text-[#3e5338]`}>{periodLabel}</h3>
                      </div>
                      <article className="min-w-0">
                        {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
                        {html ? (
                          <div
                            className="articol-continut max-w-[72ch] text-[1.02rem] leading-[1.85] text-[#3f4a3c] sm:text-[1.08rem]"
                            dangerouslySetInnerHTML={{
                              __html: optimizeArticolContinutHtml(html),
                            }}
                          />
                        ) : null}
                        {entry.galerie.length > 0 ? (
                          <NoutateGalerie
                            urls={entry.galerie}
                            titlu={periodLabel}
                            showTitle={false}
                            layout="timeline"
                            className={html ? "mt-8 max-w-[52rem]" : "max-w-[52rem]"}
                          />
                        ) : null}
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
      <PublicSiteFooter />
    </div>
  );
}
