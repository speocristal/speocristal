import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { AlteEvenimenteSection } from "@/app/_components/AlteEvenimenteSection";
import { PublicArticleHero } from "@/app/_components/PublicArticleHero";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { CLUB_NAME } from "@/lib/club";
import {
  EVENIMENTE_PUBLIC_PATH,
  evenimentCover,
  evenimentExcerpt,
  evenimentPublicPath,
  formatEvenimentInterval,
} from "@/lib/evenimente";
import { getEvenimentByParam, getEvenimentePublic } from "@/lib/evenimente-data";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { optimizeArticolContinutHtml } from "@/lib/public-html-images";

export const revalidate = 3600;

/** Gol: paginile se generează la prima vizită și apoi se servesc din cache (ISR, `revalidate`). */
export function generateStaticParams() {
  return [];
}

type PageParams = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { id } = await params;
  const [hero, entry] = await Promise.all([getPaginaHero("evenimente"), getEvenimentByParam(id)]);

  if (!hero.publica) {
    return { title: "Pagină indisponibilă" };
  }

  if (!entry) {
    return { title: "Eveniment negăsit" };
  }

  const description = evenimentExcerpt(entry, 160);
  const cover = evenimentCover(entry);

  return {
    title: entry.titlu,
    description,
    openGraph: {
      type: "article",
      title: entry.titlu,
      description,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function EvenimentDetailPage({ params }: PageParams) {
  const { id } = await params;
  const hero = await getPaginaHero("evenimente");
  if (!hero.publica) {
    notFound();
  }

  const entry = await getEvenimentByParam(id);
  if (!entry) {
    notFound();
  }
  if (id !== entry.slug) {
    redirect(evenimentPublicPath(entry));
  }

  const cover = evenimentCover(entry);
  const altele = await getEvenimentePublic().then((all) =>
    all.filter((item) => item.id !== entry.id).slice(0, 3),
  );

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <article>
          <PublicArticleHero coverSrc={cover}>
            <Link
              data-hero-reveal
              href={EVENIMENTE_PUBLIC_PATH}
              className="inline-flex items-center gap-3 text-sm font-semibold text-[#e0e5ba] transition hover:gap-5"
            >
              ← Toate evenimentele
            </Link>
            <div
              data-hero-reveal
              className="mt-16 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[.17em] text-[#dce1b7] sm:mt-24"
            >
              <time dateTime={`${entry.data_inceput}T${entry.ora_inceput.slice(0, 5)}`}>
                {formatEvenimentInterval(entry)}
              </time>
              <span className="rounded-full border border-white/30 px-3 py-1.5 text-white/85">
                Eveniment
              </span>
            </div>
            <h1
              data-hero-reveal
              className="mt-6 max-w-5xl text-[clamp(3rem,7vw,7rem)] font-semibold leading-[.98] tracking-[-.075em]"
            >
              {entry.titlu}
            </h1>
            {entry.rezumat ? (
              <p
                data-hero-reveal
                className="mt-8 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl"
              >
                {entry.rezumat}
              </p>
            ) : null}
            {entry.locatie ? (
              <p
                data-hero-reveal
                className="mt-8 inline-flex items-center gap-2 text-base text-white/75 sm:text-lg"
              >
                <MapPinIcon className="size-5 shrink-0" aria-hidden />
                {entry.locatie}
              </p>
            ) : null}
            <div
              data-hero-reveal
              className="mt-14 flex items-center justify-between border-t border-white/25 pt-5 text-xs font-semibold uppercase tracking-[.17em] text-white/65"
            >
              <span>{CLUB_NAME}</span>
              <span aria-hidden>↓</span>
            </div>
          </PublicArticleHero>

          <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
            <div
              data-home-reveal
              className="articol-continut mx-auto max-w-6xl text-base leading-8 text-[#3f4a3c] sm:text-lg"
              dangerouslySetInnerHTML={{
                __html: optimizeArticolContinutHtml(entry.descriere),
              }}
            />
          </div>
        </article>

        <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <AlteEvenimenteSection
            evenimente={altele}
            className="border-t border-[#cbd2bd] pt-12"
          />
          <Link
            href={EVENIMENTE_PUBLIC_PATH}
            className="mt-16 inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5"
          >
            ← Înapoi la evenimente
          </Link>
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
