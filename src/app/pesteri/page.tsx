import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import {
  pesteraCover,
  pesteraExcerpt,
  pesteraPublicPath,
  type PesteraEntry,
} from "@/lib/pesteri";
import { getPesteriEntries } from "@/lib/pesteri-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("pesteri");
  return {
    title: hero.meta_title?.trim() || "Peșteri",
    description:
      hero.meta_description?.trim() ||
      "Peșteri explorate și documentate de Clubul Speologic Cristal Oradea.",
  };
}

export const revalidate = 3600;

function CaveCard({ entry, index }: { entry: PesteraEntry; index: number }) {
  const cover = pesteraCover(entry);
  const featured = index === 0;

  return (
    <li data-home-reveal className={featured ? "sm:col-span-2 lg:col-span-2" : ""}>
      <Link
        href={pesteraPublicPath(entry)}
        aria-label={`Descoperă peștera: ${entry.titlu}`}
        className={`group block h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] ${featured ? "lg:grid lg:grid-cols-[1.25fr_.75fr]" : ""}`}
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
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#758164,#354030_45%,#1e281e)]" />
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">Peșteră</span>
        </div>
        <article className={`flex h-full flex-col p-5 sm:p-6 ${featured ? "lg:justify-between lg:p-8" : ""}`}>
          <div>
            <div className="flex items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[.14em] text-[#81896d]">
              <span>Din arhiva clubului</span><span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h2 className={`mt-4 font-semibold leading-[1.06] tracking-[-.045em] text-[#283025] ${featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{entry.titlu}</h2>
            {entry.locatie ? <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#687362]"><MapPinIcon className="size-3.5 shrink-0" aria-hidden />{entry.locatie}</p> : null}
            <p className="mt-3 line-clamp-4 text-sm leading-6 text-[#657064]">{pesteraExcerpt(entry, featured ? 200 : 130)}</p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 self-start border-b border-[#899574] pb-1.5 text-sm font-bold text-[#303e2b]">Descoperă peștera <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span></span>
        </article>
      </Link>
    </li>
  );
}

export default async function PesteriPage() {
  let pesteri: PesteraEntry[] = [];
  let loadError: string | null = null;

  const hero = await getPaginaHero("pesteri");

  try {
    pesteri = await getPesteriEntries();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="pesteri" hero={hero} headingId="pesteri-heading" />

        <section id="catalog" className="scroll-mt-28 px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="catalog-heading">
          <div className="mx-auto max-w-7xl">
            <div data-home-reveal className="mb-12 flex flex-col justify-between gap-5 border-b border-[#cdd2be] pb-8 sm:mb-14 sm:flex-row sm:items-end">
              <div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Subteran</p><h2 id="catalog-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Dincolo de intrare</h2></div>
              {pesteri.length > 0 ? <p className="text-sm text-[#687362]">{pesteri.length} {pesteri.length === 1 ? "peșteră" : "peșteri"}</p> : null}
            </div>
            {loadError ? (
              <div role="alert" className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900"><p>Nu s-au putut încărca peșterile. Încearcă din nou mai târziu.</p>{process.env.NODE_ENV !== "production" ? <p className="mt-3 text-sm">{loadError}</p> : null}</div>
            ) : pesteri.length === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">În curând vor apărea peșteri aici.</p>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{pesteri.map((entry, index) => <CaveCard key={entry.id} entry={entry} index={index} />)}</ul>
            )}
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"><Link href="/" className="inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi acasă</Link></div>
      </main>
      <HomeFooter />
    </div>
  );
}
