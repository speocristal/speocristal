import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { NoutateGalerie } from "@/app/noutati/NoutateGalerie";
import {
  PESTERI_PUBLIC_PATH,
  pesteraExcerpt,
  pesteraGalerieUrls,
  pesteraPublicPath,
} from "@/lib/pesteri";
import { LinkedNoutatiSection } from "@/app/_components/LinkedNoutatiSection";
import { getNoutatiForPestera } from "@/lib/noutati-pesteri-data";
import { getPesteraByParam } from "@/lib/pesteri-data";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/pesteri/[id]">): Promise<Metadata> {
  const { id } = await params;
  const entry = await getPesteraByParam(id);

  if (!entry) {
    return { title: "Peșteră negăsită" };
  }

  const description = pesteraExcerpt(entry, 160);
  const cover = entry.imagine_coperta || entry.galerie[0] || null;

  return {
    title: entry.titlu,
    description,
    openGraph: {
      type: "article",
      title: entry.titlu,
      description,
      modifiedTime: entry.updated_at,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function PesteraPage({ params }: PageProps<"/pesteri/[id]">) {
  const { id } = await params;
  const entry = await getPesteraByParam(id);
  if (!entry) {
    notFound();
  }

  if (id !== entry.slug) {
    redirect(pesteraPublicPath(entry));
  }

  const galerieUrls = pesteraGalerieUrls(entry);
  const noutatiLegate = await getNoutatiForPestera(entry.id);

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <article>
          <header className="mx-3 overflow-hidden rounded-[1.75rem] bg-[#293328] px-6 pb-14 pt-36 text-white sm:mx-5 sm:rounded-[2.25rem] sm:px-10 sm:pb-20 sm:pt-44 lg:mx-7 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <Link data-hero-reveal href={PESTERI_PUBLIC_PATH} className="inline-flex items-center gap-3 text-sm font-semibold text-[#e0e5ba] transition hover:gap-5">← Toate peșterile</Link>
              <p data-hero-reveal className="mt-16 text-xs font-bold uppercase tracking-[.2em] text-[#dce1b7] sm:mt-24">Din arhiva clubului / Peșteri</p>
              <h1 data-hero-reveal className="mt-6 max-w-5xl text-[clamp(3rem,7vw,7rem)] font-semibold leading-[.98] tracking-[-.075em]">{entry.titlu}</h1>
              {entry.locatie ? <p data-hero-reveal className="mt-8 inline-flex items-center gap-2 text-base text-white/75 sm:text-lg"><MapPinIcon className="size-5 shrink-0" aria-hidden />{entry.locatie}</p> : null}
              <div data-hero-reveal className="mt-14 flex items-center justify-between border-t border-white/25 pt-5 text-xs font-semibold uppercase tracking-[.17em] text-white/65"><span>Explorare și documentare</span><span aria-hidden>↓</span></div>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
            {galerieUrls.length > 0 ? <div data-home-reveal="photo" className="overflow-hidden rounded-[1.75rem]"><NoutateGalerie urls={galerieUrls} titlu={entry.titlu} showTitle={false} className="mt-0" /></div> : null}
            {/* HTML curățat la salvare, scris doar de admini. */}
            <div data-home-reveal className={`articol-continut mx-auto max-w-6xl text-base leading-8 text-[#3f4a3c] sm:text-lg ${galerieUrls.length > 0 ? "mt-16" : ""}`} dangerouslySetInnerHTML={{ __html: entry.descriere }} />
          </div>
        </article>
        <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <LinkedNoutatiSection noutati={noutatiLegate} className="border-t border-[#cbd2bd] pt-12" />
          <Link href={PESTERI_PUBLIC_PATH} className="mt-16 inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">← Înapoi la peșteri</Link>
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}
