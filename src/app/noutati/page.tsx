import type { Metadata } from "next";
import Link from "next/link";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import {
  noutateCover,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
  type NoutateEntry,
} from "@/lib/noutati";
import { getNoutatiEntries } from "@/lib/noutati-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("noutati");
  return {
    title: hero.meta_title?.trim() || "Noutăți",
    description:
      hero.meta_description?.trim() ||
      "Noutăți, explorări și viața Clubului Speologic Cristal Oradea.",
  };
}

// Servită din cache; regenerată la salvare din admin (revalidatePath) sau o dată pe oră.
export const revalidate = 3600;

function ArticleCard({ entry, featured = false, index }: { entry: NoutateEntry; featured?: boolean; index: number }) {
  const date = noutateDataAfisata(entry);
  const cover = noutateCover(entry);

  return (
    <li data-home-reveal className={featured ? "sm:col-span-2 lg:col-span-2" : ""}>
      <Link
        href={noutatePublicPath(entry)}
        aria-label={`Citește articolul: ${entry.titlu}`}
        className={`group block h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] ${featured ? "lg:grid lg:grid-cols-2" : ""}`}
      >
        <div className={`relative overflow-hidden bg-[#354030] ${featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[340px]" : "aspect-[16/10]"}`}>
          {cover ? (
            <PublicStorageImage
              src={cover}
              alt=""
              priority={featured}
              loading={featured ? "eager" : "lazy"}
              sizes={
                featured
                  ? "(max-width: 1024px) 100vw, 66vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              className="transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none"
            />
          ) : (
            <div aria-hidden className="absolute inset-0 flex items-end bg-[radial-gradient(circle_at_75%_25%,#76805d,#354030_45%,#222b21)] p-6 text-6xl font-semibold tracking-[-.1em] text-white/15">CR.</div>
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
            {entry.etichete[0] || "Jurnal"}
          </span>
        </div>
        <article className={`flex h-full flex-col p-5 sm:p-6 ${featured ? "lg:justify-between lg:p-8" : ""}`}>
          <div>
            <div className="flex items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[.14em] text-[#81896d]">
              <time dateTime={date.toISOString().slice(0, 10)}>{noutateDateFormatter.format(date)}</time>
              <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3 className={`mt-4 font-semibold leading-[1.06] tracking-[-.045em] text-[#283025] ${featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{entry.titlu}</h3>
            {entry.subtitlu ? <p className="mt-2 text-sm font-medium leading-6 text-[#55604b] sm:text-base">{entry.subtitlu}</p> : null}
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#657064]">{noutateExcerpt(entry, featured ? 200 : 130)}</p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 self-start border-b border-[#899574] pb-1.5 text-sm font-bold text-[#303e2b]">
            Citește articolul <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
          </span>
        </article>
      </Link>
    </li>
  );
}

export default async function NoutatiPage() {
  let noutati: NoutateEntry[] = [];
  let loadError: string | null = null;

  const hero = await getPaginaHero("noutati");

  try {
    noutati = await getNoutatiEntries();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="noutati" hero={hero} headingId="noutati-heading" />

        <section id="articole" className="scroll-mt-28 px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="articole-heading">
          <div className="mx-auto max-w-7xl">
            <div data-home-reveal className="mb-12 flex flex-col justify-between gap-5 border-b border-[#cdd2be] pb-8 sm:mb-14 sm:flex-row sm:items-end">
              <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Din jurnal</p><h2 id="articole-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Ultimele însemnări</h2></div>
              {noutati.length > 0 ? <p className="text-sm text-[#687362]">{noutati.length} {noutati.length === 1 ? "articol" : "articole"}</p> : null}
            </div>

            {loadError ? (
              <div role="alert" className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900">
                <p>Nu s-au putut încărca noutățile. Încearcă din nou mai târziu.</p>
                {process.env.NODE_ENV !== "production" ? <p className="mt-3 text-sm">{loadError}</p> : null}
              </div>
            ) : noutati.length === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">În curând vor apărea noutăți aici.</p>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {noutati.map((entry, index) => <ArticleCard key={entry.id} entry={entry} index={index} featured={index === 0} />)}
              </ul>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi acasă</Link>
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}
