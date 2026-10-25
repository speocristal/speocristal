import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { AlteNoutatiSection } from "@/app/_components/AlteNoutatiSection";
import { LinkedPesteriSection } from "@/app/_components/LinkedPesteriSection";
import { CLUB_NAME } from "@/lib/club";
import { ArticleHeroGalleryLinks } from "@/app/_components/ArticleHeroGalleryLinks";
import { PublicArticleHero } from "@/app/_components/PublicArticleHero";
import {
  NOUTATI_PUBLIC_PATH,
  noutateCategorieLabel,
  noutateCover,
  noutateGalerieUrls,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
} from "@/lib/noutati";
import { getPesteriForNoutate } from "@/lib/noutati-pesteri-data";
import { galerieVideoFromDb } from "@/lib/galerie-video";
import { optimizeArticolContinutHtml } from "@/lib/public-html-images";
import { getNoutateByParam, getNoutatiEntries } from "@/lib/noutati-data";
import { NoutateGalerie } from "../NoutateGalerie";
import { NoutateVideoGalerie } from "../NoutateVideoGalerie";

export const revalidate = 3600;

/** Gol: paginile se generează la prima vizită și apoi se servesc din cache (ISR, `revalidate`). */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: PageProps<"/noutati/[id]">): Promise<Metadata> {
  const { id } = await params;
  const entry = await getNoutateByParam(id);

  if (!entry) return { title: "Noutate negăsită" };

  const description = noutateExcerpt(entry, 160);
  const cover = noutateCover(entry);

  return {
    title: entry.titlu,
    description,
    openGraph: {
      type: "article",
      title: entry.titlu,
      description,
      publishedTime: noutateDataAfisata(entry).toISOString(),
      modifiedTime: entry.updated_at,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function NoutatePage({ params }: PageProps<"/noutati/[id]">) {
  const { id } = await params;
  const entry = await getNoutateByParam(id);
  if (!entry) notFound();
  if (id !== entry.slug) redirect(noutatePublicPath(entry));

  const date = noutateDataAfisata(entry);
  const cover = noutateCover(entry);
  const galerieUrls = noutateGalerieUrls(entry);
  const galerieVideo = galerieVideoFromDb(entry.videouri_youtube);
  const [pesteriLegate, altele] = await Promise.all([
    getPesteriForNoutate(entry.id),
    getNoutatiEntries().then((all) => all.filter((n) => n.id !== entry.id).slice(0, 3)),
  ]);

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <article>
          <PublicArticleHero coverSrc={cover}>
            <Link data-hero-reveal href={NOUTATI_PUBLIC_PATH} className="inline-flex items-center gap-3 text-sm font-semibold text-[#e0e5ba] transition hover:gap-5">← Toate noutățile</Link>
            <div data-hero-reveal className="mt-16 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[.17em] text-[#dce1b7] sm:mt-24">
              <time dateTime={date.toISOString().slice(0, 10)}>{noutateDateFormatter.format(date)}</time>
              <span className="rounded-full border border-white/30 px-3 py-1.5 text-white/85">
                {noutateCategorieLabel(entry)}
              </span>
            </div>
            <h1 data-hero-reveal className="mt-6 max-w-5xl text-[clamp(3rem,7vw,7rem)] font-semibold leading-[.98] tracking-[-.075em]">{entry.titlu}</h1>
            {entry.subtitlu ? <p data-hero-reveal className="mt-8 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl">{entry.subtitlu}</p> : null}
            <ArticleHeroGalleryLinks
              data-hero-reveal
              hasPhotoGallery={galerieUrls.length > 0}
              hasVideoGallery={galerieVideo.length > 0}
              className="mt-10 sm:mt-12"
            />
            <div data-hero-reveal className="mt-14 flex items-center justify-between border-t border-white/25 pt-5 text-xs font-semibold uppercase tracking-[.17em] text-white/65"><span>{CLUB_NAME}</span><span aria-hidden>↓</span></div>
          </PublicArticleHero>

          <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
            {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
            <div
              data-home-reveal
              className="articol-continut mx-auto max-w-6xl text-base leading-8 text-[#3f4a3c] sm:text-lg"
              dangerouslySetInnerHTML={{
                __html: optimizeArticolContinutHtml(entry.continut),
              }}
            />

            {galerieUrls.length > 0 ? (
              <div data-home-reveal="photo" className="mt-16">
                <NoutateGalerie urls={galerieUrls} titlu={entry.titlu} className="mt-0" />
              </div>
            ) : null}

            {galerieVideo.length > 0 ? (
              <div data-home-reveal className="mt-16">
                <NoutateVideoGalerie videos={galerieVideo} titlu={entry.titlu} />
              </div>
            ) : null}
          </div>
        </article>

        <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <LinkedPesteriSection pesteri={pesteriLegate} className="border-t border-[#cbd2bd] pt-12" />

          <AlteNoutatiSection noutati={altele} className="mt-20 border-t border-[#cbd2bd] pt-12" />
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
