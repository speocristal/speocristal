import type { Metadata } from "next";
import Link from "next/link";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Istorie | Club Speologic Cristal",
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

  try {
    const prisma = getPrisma();
    entries = await prisma.istorieClub.findMany({
      orderBy: { an: "asc" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Eroare necunoscută la baza de date.";

    return (
      <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
        <main className="mx-auto max-w-3xl px-6 py-16 sm:px-8">
          <Link
            href="/"
            className="mb-6 inline-block text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            ← Acasă
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Istoria Clubului Speologic Cristal
          </h1>
          <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-6 py-4 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            Nu s-a putut încărca istoria din baza de date.
          </p>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            Pe Hostinger, în <strong>Variabile de mediu</strong>, setează fie{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">DATABASE_URL</code>,
            fie variabilele separate (recomandat):{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">DATABASE_HOST=127.0.0.1</code>,{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">DATABASE_USER</code>,{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">DATABASE_PASSWORD</code>,{" "}
            <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">DATABASE_NAME</code>.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-zinc-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-3xl px-6 py-16 sm:px-8">
        <header className="mb-12 border-b border-zinc-200 pb-8 dark:border-zinc-800">
          <Link
            href="/"
            className="mb-6 inline-block text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            ← Acasă
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Istoria Clubului Speologic Cristal
          </h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Cronologie a activității clubului, de la întâlnirea din Vadu Crișului
            (1980) până în 2001.
          </p>
        </header>

        {entries.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 bg-white px-6 py-10 text-center text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            Nu există încă intrări în baza de date.
          </p>
        ) : (
          <ol className="relative space-y-0">
            {entries.map((entry, index) => (
              <li
                key={entry.id}
                className="relative border-l border-zinc-200 pb-12 pl-8 last:pb-0 dark:border-zinc-800"
              >
                <span
                  aria-hidden
                  className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950"
                />
                <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <h2 className="text-xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                    {formatAn(entry.an, entry.anSfarsit)}
                  </h2>
                  <div className="mt-4 whitespace-pre-line text-base leading-7 text-zinc-700 dark:text-zinc-300">
                    {entry.descriere}
                  </div>
                </div>
                {index < entries.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute -left-px top-5 h-[calc(100%-1.25rem)] w-px bg-zinc-200 dark:bg-zinc-800"
                  />
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  );
}
