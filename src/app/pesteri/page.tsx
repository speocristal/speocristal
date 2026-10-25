import type { Metadata } from "next";
import Link from "next/link";
import { PesteraInfiniteListing } from "@/app/_components/PesteraInfiniteListing";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { getPesteriEntriesPage } from "@/lib/pesteri-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("pesteri");
  return {
    title: hero.meta_title?.trim() || "Peșteri",
    description:
      hero.meta_description?.trim() ||
      "Peșteri explorate și documentate de Clubul de Speologie Cristal Oradea.",
  };
}

export const revalidate = 3600;

export default async function PesteriPage() {
  let initialEntries: Awaited<ReturnType<typeof getPesteriEntriesPage>>["entries"] = [];
  let total = 0;
  let loadError: string | null = null;

  const hero = await getPaginaHero("pesteri");

  try {
    const page = await getPesteriEntriesPage(0);
    initialEntries = page.entries;
    total = page.total;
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
              {total > 0 ? <p className="text-sm text-[#687362]">{total} {total === 1 ? "peșteră" : "peșteri"}</p> : null}
            </div>
            {loadError ? (
              <div role="alert" className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900"><p>Nu s-au putut încărca peșterile. Încearcă din nou mai târziu.</p>{process.env.NODE_ENV !== "production" ? <p className="mt-3 text-sm">{loadError}</p> : null}</div>
            ) : total === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">În curând vor apărea peșteri aici.</p>
            ) : (
              <PesteraInfiniteListing initialEntries={initialEntries} total={total} />
            )}
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8"><Link href="/" className="inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi acasă</Link></div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
