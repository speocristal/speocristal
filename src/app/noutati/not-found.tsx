import Link from "next/link";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { NOUTATI_PUBLIC_PATH } from "@/lib/noutati";

export default function NoutateNotFound() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeHeader />
      <main id="continut" className="flex flex-1 flex-col justify-center px-5 py-36 sm:px-8">
        <div className="mx-auto w-full max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">404 / Noutăți</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[.98] tracking-[-.07em] sm:text-7xl">Articolul nu a fost găsit.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[#667160]">Poate a fost șters sau adresa nu este corectă.</p>
          <Link href={NOUTATI_PUBLIC_PATH} className="mt-10 inline-flex min-h-12 items-center rounded-full bg-[#293328] px-6 text-sm font-bold text-white transition hover:bg-[#4d6047]">← Toate noutățile</Link>
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
