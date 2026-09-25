import type { Metadata } from "next";
import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { Footer, Header } from "@/app/_homeComponents";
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
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="content-main">
        <p className="text-sm">
          <Link
            href={PESTERI_PUBLIC_PATH}
            className="text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900 hover:decoration-ink-900"
          >
            ← Toate peșterile
          </Link>
        </p>

        <article className="mt-8">
          {entry.locatie ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-ink-500">
              <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
              {entry.locatie}
            </p>
          ) : null}
          <h1
            className={`font-display text-4xl leading-tight text-ink-900 sm:text-5xl ${entry.locatie ? "mt-3" : ""}`}
          >
            {entry.titlu}
          </h1>

          {galerieUrls.length > 0 ? (
            <div className="mt-8">
              <NoutateGalerie urls={galerieUrls} titlu={entry.titlu} />
            </div>
          ) : null}

          <div
            className="articol-continut mt-10 text-base leading-8 text-ink-700 sm:text-lg"
            dangerouslySetInnerHTML={{ __html: entry.descriere }}
          />
        </article>

        <LinkedNoutatiSection
          noutati={noutatiLegate}
          className="mt-20 border-t border-ink-900/10 pt-10"
        />
      </main>
      <Footer />
    </div>
  );
}
