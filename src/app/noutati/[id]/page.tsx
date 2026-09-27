import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { LinkedPesteriSection } from "@/app/_components/LinkedPesteriSection";
import {
  NOUTATI_PUBLIC_PATH,
  noutateCover,
  noutateGalerieUrls,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
} from "@/lib/noutati";
import { getPesteriForNoutate } from "@/lib/noutati-pesteri-data";
import { getNoutateByParam, getNoutatiEntries } from "@/lib/noutati-data";
import { NoutateGalerie } from "../NoutateGalerie";
import { NoutateVideoGalerie } from "../NoutateVideoGalerie";

export const revalidate = 3600;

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
  const galerieUrls = noutateGalerieUrls(entry);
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
          <header className="mx-3 overflow-hidden rounded-[1.75rem] bg-[#293328] px-6 pb-14 pt-36 text-white sm:mx-5 sm:rounded-[2.25rem] sm:px-10 sm:pb-20 sm:pt-44 lg:mx-7 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <Link data-hero-reveal href={NOUTATI_PUBLIC_PATH} className="inline-flex items-center gap-3 text-sm font-semibold text-[#e0e5ba] transition hover:gap-5">← Toate noutățile</Link>
              <div data-hero-reveal className="mt-16 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[.17em] text-[#dce1b7] sm:mt-24">
                <time dateTime={date.toISOString().slice(0, 10)}>{noutateDateFormatter.format(date)}</time>
                {entry.etichete.map((label) => <span key={label} className="rounded-full border border-white/30 px-3 py-1.5 text-white/85">{label}</span>)}
              </div>
              <h1 data-hero-reveal className="mt-6 max-w-5xl text-[clamp(3rem,7vw,7rem)] font-semibold leading-[.98] tracking-[-.075em]">{entry.titlu}</h1>
              {entry.subtitlu ? <p data-hero-reveal className="mt-8 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl">{entry.subtitlu}</p> : null}
              <div data-hero-reveal className="mt-14 flex items-center justify-between border-t border-white/25 pt-5 text-xs font-semibold uppercase tracking-[.17em] text-white/65"><span>Club Speologic Cristal · Oradea</span><span aria-hidden>↓</span></div>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
            {galerieUrls.length > 0 ? (
              <div data-home-reveal="photo" className="overflow-hidden rounded-[1.75rem]">
                <NoutateGalerie urls={galerieUrls} titlu={entry.titlu} showTitle={false} className="mt-0" />
              </div>
            ) : null}

            {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
            <div data-home-reveal className={`articol-continut mx-auto max-w-3xl text-base leading-8 text-[#3f4a3c] sm:text-lg ${galerieUrls.length > 0 ? "mt-16" : ""}`} dangerouslySetInnerHTML={{ __html: entry.continut }} />

            {entry.videouri_youtube.length > 0 ? (
              <div data-home-reveal className="mt-16"><NoutateVideoGalerie videoIds={entry.videouri_youtube} titlu={entry.titlu} /></div>
            ) : null}
          </div>
        </article>

        <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
          <LinkedPesteriSection pesteri={pesteriLegate} className="border-t border-[#cbd2bd] pt-12" />

          {altele.length > 0 ? (
            <aside data-home-reveal className="mt-20 border-t border-[#cbd2bd] pt-12" aria-labelledby="altele-heading">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Mai departe în jurnal</p>
              <h2 id="altele-heading" className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">Alte noutăți</h2>
              <ul className="mt-10 grid gap-5 md:grid-cols-3">
                {altele.map((item) => {
                  const itemDate = noutateDataAfisata(item);
                  const cover = noutateCover(item);
                  return (
                    <li key={item.id}>
                      <Link href={noutatePublicPath(item)} className="group block h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348]">
                        {cover ? (
                          <div className="aspect-[4/3] overflow-hidden bg-[#293328]">
                            {/* eslint-disable-next-line @next/next/no-img-element -- imagine din storage cu dimensiuni necunoscute */}
                            <img src={cover} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                          </div>
                        ) : null}
                        <div className="p-6"><time dateTime={itemDate.toISOString().slice(0, 10)} className="text-xs font-semibold uppercase tracking-[.1em] text-[#81896d]">{noutateDateFormatter.format(itemDate)}</time><h3 className="mt-3 text-xl font-semibold leading-tight tracking-[-.04em]">{item.titlu}</h3><span className="mt-6 inline-block text-sm font-bold text-[#58644c]">Citește ↗</span></div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </aside>
          ) : null}
        </div>
      </main>
      <HomeFooter />
    </div>
  );
}
