import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "../_homeComponents";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Istorie",
  description: "Cronologia Clubului Speologic Cristal Oradea, 1980–2001.",
};

export const dynamic = "force-dynamic";

function formatAn(an: number, anSfarsit: number | null) {
  if (anSfarsit) {
    return `${an}–${anSfarsit}`;
  }

  return String(an);
}

export default async function IstoriePage() {
  let entries: Awaited<
    ReturnType<ReturnType<typeof getPrisma>["istorieClub"]["findMany"]>
  > = [];
  let loadError: string | null = null;

  try {
    const prisma = getPrisma();
    entries = await prisma.istorieClub.findMany({
      orderBy: { an: "asc" },
    });
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";
  }

  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32">
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">
          Din 1980
        </p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-6xl">
          Istoria Clubului Speologic Cristal
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink-600 sm:text-lg">
          Cronologie a activității clubului, de la întâlnirea din Vadu Crișului
          până în 2001.
        </p>

        {loadError ? (
          <div className="mt-12">
            <p className="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-red-900">
              Nu s-a putut încărca istoria din baza de date.
            </p>
            <p className="mt-4 text-sm text-ink-600">{loadError}</p>
            <p className="mt-4 text-sm leading-7 text-ink-600">
              Pe Hostinger, în <strong>Variabile de mediu</strong>, setează fie{" "}
              <code className="rounded bg-paper-200 px-1">DATABASE_URL</code>, fie
              variabilele separate (recomandat):{" "}
              <code className="rounded bg-paper-200 px-1">DATABASE_HOST=127.0.0.1</code>,{" "}
              <code className="rounded bg-paper-200 px-1">DATABASE_USER</code>,{" "}
              <code className="rounded bg-paper-200 px-1">DATABASE_PASSWORD</code>,{" "}
              <code className="rounded bg-paper-200 px-1">DATABASE_NAME</code>.
            </p>
          </div>
        ) : entries.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-ink-900/15 bg-paper-50 px-6 py-10 text-center text-ink-600">
            Nu există încă intrări în baza de date.
          </p>
        ) : (
          <ol className="mt-16">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="relative border-l border-ink-900/10 pb-12 pl-8 last:pb-0"
              >
                <span
                  aria-hidden
                  className="absolute top-2 -left-1.5 size-3 rounded-full border-2 border-ink-900/15 bg-paper-100"
                />
                <article className="rounded-[1.25rem] bg-paper-50 p-6 shadow-card">
                  <h2 className="font-display text-2xl tabular-nums text-ink-900">
                    {formatAn(entry.an, entry.anSfarsit)}
                  </h2>
                  <div className="mt-4 whitespace-pre-line text-base leading-8 text-ink-700">
                    {entry.descriere}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}

        <p className="mt-16">
          <Link
            href="/"
            className="text-sm text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900 hover:decoration-ink-900"
          >
            ← Înapoi acasă
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
