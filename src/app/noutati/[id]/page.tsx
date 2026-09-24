import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Footer, Header } from "@/app/_homeComponents";
import {
  NOUTATI_PUBLIC_PATH,
  noutateCover,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
} from "@/lib/noutati";
import { getNoutateByParam, getNoutatiEntries } from "@/lib/noutati-data";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/noutati/[id]">): Promise<Metadata> {
  const { id } = await params;
  const entry = await getNoutateByParam(id);

  if (!entry) {
    return { title: "Noutate negăsită" };
  }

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
  if (!entry) {
    notFound();
  }

  if (id !== entry.slug) {
    redirect(noutatePublicPath(entry));
  }

  const data = noutateDataAfisata(entry);
  const cover = noutateCover(entry);
  const altele = (await getNoutatiEntries())
    .filter((n) => n.id !== entry.id)
    .slice(0, 3);

  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main
        id="continut"
        className="mx-auto max-w-3xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32"
      >
        <p className="text-sm">
          <Link
            href={NOUTATI_PUBLIC_PATH}
            className="text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900 hover:decoration-ink-900"
          >
            ← Toate noutățile
          </Link>
        </p>

        <article className="mt-8">
          <header>
            <time
              dateTime={data.toISOString().slice(0, 10)}
              className="text-sm tracking-[0.18em] text-ink-500 uppercase"
            >
              {noutateDateFormatter.format(data)}
            </time>
            <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-5xl">
              {entry.titlu}
            </h1>
          </header>

          {cover ? (
            <div className="mt-8 overflow-hidden rounded-[1.25rem] bg-ink-900/5 shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element -- dimensiuni necunoscute, imagine din storage */}
              <img
                src={cover}
                alt=""
                className="aspect-[16/9] size-full object-cover"
              />
            </div>
          ) : null}

          {/* HTML curățat la salvare (sanitizeNoutateHtml), scris doar de admini. */}
          <div
            className="articol-continut mt-8 text-base leading-8 text-ink-700 sm:text-lg"
            dangerouslySetInnerHTML={{ __html: entry.continut }}
          />

          {entry.galerie.length > 0 ? (
            <section aria-labelledby="galerie" className="mt-14">
              <h2
                id="galerie"
                className="text-sm tracking-[0.18em] text-ink-500 uppercase"
              >
                Galerie foto
              </h2>
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {entry.galerie.map((url, index) => (
                  <li
                    key={url}
                    className="overflow-hidden rounded-xl bg-ink-900/5 shadow-card"
                  >
                    <a href={url} target="_blank" rel="noreferrer" className="block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- dimensiuni necunoscute, imagine din storage */}
                      <img
                        src={url}
                        alt={`${entry.titlu} – imagine ${index + 1}`}
                        loading="lazy"
                        className="aspect-square size-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        {altele.length > 0 ? (
          <aside className="mt-20 border-t border-ink-900/10 pt-10">
            <h2 className="text-sm tracking-[0.18em] text-ink-500 uppercase">
              Alte noutăți
            </h2>
            <ul className="mt-6 grid gap-4">
              {altele.map((n) => {
                const d = noutateDataAfisata(n);
                return (
                  <li key={n.id}>
                    <Link
                      href={noutatePublicPath(n)}
                      className="group flex flex-col gap-1 rounded-2xl bg-paper-50 p-5 shadow-card transition-shadow hover:shadow-float"
                    >
                      <time dateTime={d.toISOString().slice(0, 10)} className="text-xs text-ink-500">
                        {noutateDateFormatter.format(d)}
                      </time>
                      <span className="font-display text-xl leading-snug text-ink-900 group-hover:text-ink-600">
                        {n.titlu}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}
