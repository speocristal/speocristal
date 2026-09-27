import type { Metadata } from "next";
import Link from "next/link";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";

export const metadata: Metadata = {
  title: "Evenimente",
  description: "Evenimente și ieșiri ale Clubului de Speologie Cristal Oradea.",
};

export default function EvenimentePage() {
  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut" className="mx-auto max-w-3xl px-5 py-32 sm:px-8 sm:py-40">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Calendar club</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-.065em] sm:text-6xl">Evenimente</h1>
        <p className="mt-6 text-base leading-7 text-[#657064] sm:text-lg">
          În curând publicăm aici ieșirile, stagiile și întâlnirile deschise. Urmărește și secțiunea{" "}
          <Link href="/noutati" className="font-semibold text-[#303e2b] underline underline-offset-4">
            Noutăți
          </Link>
          .
        </p>
        <Link
          href="/"
          className="mt-12 inline-flex items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5"
        >
          ← Înapoi acasă
        </Link>
      </main>
      <HomeFooter />
    </div>
  );
}
