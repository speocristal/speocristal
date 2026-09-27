import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { photos } from "@/app/_homeComponents/photos";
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

function CaveCard({ entry, index }: { entry: PesteraEntry; index: number }) {
  const cover = pesteraCover(entry);
  const featured = index === 0;

  return (
    <li data-home-reveal className={featured ? "lg:col-span-3" : ""}>
      <Link
        href={pesteraPublicPath(entry)}
        aria-label={`Descoperă peștera: ${entry.titlu}`}
        className={`group block h-full overflow-hidden rounded-[1.75rem] bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-32px_rgba(27,36,25,.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] ${featured ? "lg:grid lg:grid-cols-[1.3fr_.7fr]" : ""}`}
      >
        <div className={`relative overflow-hidden bg-[#354030] ${featured ? "aspect-[4/3] lg:aspect-auto lg:min-h-[470px]" : "aspect-[4/3]"}`}>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- imagine din storage cu dimensiuni necunoscute
            <img src={cover} alt="" loading={featured ? "eager" : "lazy"} className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none" />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#758164,#354030_45%,#1e281e)]" />
          )}
          <span className="absolute left-5 top-5 rounded-full border border-white/40 bg-[#263024]/65 px-4 py-2 text-[11px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">Peșteră</span>
        </div>
        <article className={`flex h-full flex-col p-6 sm:p-8 ${featured ? "lg:justify-between lg:p-12" : ""}`}>
          <div>
            <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[.14em] text-[#81896d]">
              <span>Din arhiva clubului</span><span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h2 className={`mt-5 font-semibold leading-[1.04] tracking-[-.055em] text-[#283025] ${featured ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>{entry.titlu}</h2>
            {entry.locatie ? <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#687362]"><MapPinIcon className="size-4 shrink-0" aria-hidden />{entry.locatie}</p> : null}
            <p className="mt-4 line-clamp-4 text-sm leading-7 text-[#657064] sm:text-base">{pesteraExcerpt(entry, featured ? 230 : 150)}</p>
          </div>
          <span className="mt-8 inline-flex items-center gap-3 self-start border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b]">Descoperă peștera <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">↗</span></span>
        </article>
      </Link>
    </li>
  );
}

export default async function PesteriPage() {
  let pesteri: PesteraEntry[] = [];
  let loadError: string | null = null;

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
        <section className="relative mx-3 min-h-[620px] overflow-hidden rounded-[1.75rem] bg-[#252d25] text-white sm:mx-5 sm:min-h-[680px] sm:rounded-[2.25rem] lg:mx-7" aria-labelledby="pesteri-heading">
          <PlaceholderImage src={photos.hero} tone="forest" priority alt="Lumină naturală în interiorul unei peșteri" className="absolute inset-0 size-full" sizes="100vw" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,25,21,.84)_0%,rgba(18,25,21,.42)_65%,rgba(18,25,21,.22)_100%)]" />
          <div className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-between px-6 pb-9 pt-32 sm:min-h-[680px] sm:px-10 sm:pb-12 sm:pt-40 lg:px-14">
            <div>
              <p data-hero-reveal className="text-xs font-bold uppercase tracking-[.22em] text-[#e2e3ba]">Sub munte · din arhiva Cristal</p>
              <h1 data-hero-reveal id="pesteri-heading" className="mt-7 max-w-[10ch] text-[clamp(4rem,10vw,9rem)] font-semibold leading-[.9] tracking-[-.08em]">Peșteri<span className="text-[#dfe4b2]">.</span></h1>
              <p data-hero-reveal className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-xl">Locuri pe care le-am explorat sau documentat, din Apuseni și nu numai.</p>
              <a data-hero-reveal href="#catalog" className="mt-9 inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#283025] transition hover:bg-[#e3e7c0]">Descoperă peșterile <span aria-hidden className="ml-5">↘</span></a>
            </div>
            <div data-hero-reveal className="flex items-center justify-between gap-4 border-t border-white/30 pt-5 text-xs font-semibold uppercase tracking-[.16em] text-white/80"><span>Explorare și documentare</span><span aria-hidden>↓</span></div>
          </div>
        </section>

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
              <ul className="grid gap-6 lg:grid-cols-3 lg:gap-7">{pesteri.map((entry, index) => <CaveCard key={entry.id} entry={entry} index={index} />)}</ul>
            )}
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"><Link href="/" className="inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi acasă</Link></div>
      </main>
      <HomeFooter />
    </div>
  );
}
