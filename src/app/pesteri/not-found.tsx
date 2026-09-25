import Link from "next/link";
import { Footer, Header } from "../_homeComponents";
import { PESTERI_PUBLIC_PATH } from "@/lib/pesteri";

export default function PesteraNotFound() {
  return (
    <div className="min-h-full bg-paper-100 text-ink-900">
      <Header />
      <main id="continut" className="content-main">
        <h1 className="font-display text-4xl text-ink-900">Peșteră negăsită</h1>
        <p className="mt-4 text-ink-600">Link-ul nu corespunde unei peșteri publicate.</p>
        <p className="mt-8">
          <Link
            href={PESTERI_PUBLIC_PATH}
            className="text-sm text-ink-600 underline decoration-ink-900/20 underline-offset-4 hover:text-ink-900"
          >
            ← Toate peșterile
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
