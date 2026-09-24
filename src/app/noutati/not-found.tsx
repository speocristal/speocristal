import Link from "next/link";
import { Footer, Header } from "@/app/_homeComponents";
import { NOUTATI_PUBLIC_PATH } from "@/lib/noutati";

export default function NoutateNotFound() {
  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main
        id="continut"
        className="mx-auto max-w-3xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32"
      >
        <p className="text-sm tracking-[0.18em] text-ink-500 uppercase">404</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-ink-900 sm:text-5xl">
          Noutatea nu există
        </h1>
        <p className="mt-5 max-w-xl text-base leading-8 text-ink-600">
          Poate a fost ștearsă sau linkul e greșit.
        </p>
        <p className="mt-10">
          <Link
            href={NOUTATI_PUBLIC_PATH}
            className="text-sm text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900 hover:decoration-ink-900"
          >
            ← Toate noutățile
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
