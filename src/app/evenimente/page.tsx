import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EvenimenteListingSection } from "@/app/_components/EvenimenteListingSection";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getEvenimentePublic } from "@/lib/evenimente-data";
import { getPaginaHero } from "@/lib/pagini-hero-data";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("evenimente");
  if (!hero.publica) {
    return { title: "Pagină indisponibilă" };
  }
  return {
    title: hero.meta_title?.trim() || "Evenimente",
    description:
      hero.meta_description?.trim() ||
      "Evenimente și ieșiri ale Clubului de Speologie Cristal Oradea.",
  };
}

export const revalidate = 3600;

export default async function EvenimentePage() {
  let entries: Awaited<ReturnType<typeof getEvenimentePublic>> = [];
  let loadError: string | null = null;

  const hero = await getPaginaHero("evenimente");
  if (!hero.publica) {
    notFound();
  }

  try {
    entries = await getEvenimentePublic();
  } catch (error) {
    loadError = error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="evenimente" hero={hero} headingId="evenimente-heading" />

        <section
          id="calendar"
          className="scroll-mt-28 px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
          aria-labelledby="calendar-heading"
        >
          <div className="mx-auto max-w-7xl">
            {loadError ? (
              <div
                role="alert"
                className="rounded-[1.75rem] border border-red-200 bg-red-50 px-7 py-10 text-red-900"
              >
                <p>Nu s-au putut încărca evenimentele. Încearcă din nou mai târziu.</p>
                {process.env.NODE_ENV !== "production" ? (
                  <p className="mt-3 text-sm">{loadError}</p>
                ) : null}
              </div>
            ) : entries.length === 0 ? (
              <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">
                În curând publicăm aici ieșirile și întâlnirile clubului. Urmărește și secțiunea{" "}
                <Link
                  href="/noutati"
                  className="font-semibold text-[#303e2b] underline underline-offset-4"
                >
                  Noutăți
                </Link>
                .
              </p>
            ) : (
              <EvenimenteListingSection entries={entries} />
            )}
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5"
          >
            ← Înapoi acasă
          </Link>
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
