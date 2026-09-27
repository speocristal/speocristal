import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon, MapPinIcon } from "lucide-react";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { photos } from "@/app/_homeComponents/photos";

export const metadata: Metadata = {
  title: "Contact",
  description: "Scrie Clubului Speologic Cristal din Oradea.",
};

export default function ContactPage() {
  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <section className="relative mx-3 min-h-[620px] overflow-hidden rounded-[1.75rem] bg-[#253026] text-white sm:mx-5 sm:min-h-[680px] sm:rounded-[2.25rem] lg:mx-7" aria-labelledby="contact-heading">
          <PlaceholderImage src={photos.heroCaveMouth} tone="forest" priority alt="Intrarea într-o peșteră, luminată de soare" className="absolute inset-0 size-full" sizes="100vw" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,25,21,.83)_0%,rgba(18,25,21,.46)_65%,rgba(18,25,21,.27)_100%)]" />
          <div className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-between px-6 pb-9 pt-32 sm:min-h-[680px] sm:px-10 sm:pb-12 sm:pt-40 lg:px-14">
            <div>
              <p data-hero-reveal className="text-xs font-bold uppercase tracking-[.22em] text-[#e2e3ba]">Club Speologic Cristal · Oradea</p>
              <h1 data-hero-reveal id="contact-heading" className="mt-7 max-w-[11ch] text-[clamp(4rem,10vw,9rem)] font-semibold leading-[.9] tracking-[-.08em]">Hai să vorbim<span className="text-[#dfe4b2]">.</span></h1>
              <p data-hero-reveal className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-xl">Curios despre speologie, club sau o viitoare ieșire? Scrie-ne și începem de aici.</p>
              <a data-hero-reveal href="mailto:contact@speocristal.ro" className="mt-9 inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#283025] transition hover:bg-[#e3e7c0]">Trimite un e-mail <span aria-hidden className="ml-5">↗</span></a>
            </div>
            <div data-hero-reveal className="flex items-center justify-between gap-4 border-t border-white/30 pt-5 text-xs font-semibold uppercase tracking-[.16em] text-white/80"><span>Oradea · România</span><span aria-hidden>↓</span></div>
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="contact-details-heading">
          <div className="mx-auto max-w-7xl">
            <div data-home-reveal className="mb-12 border-b border-[#cdd2be] pb-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Primul pas</p><h2 id="contact-details-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Ne găsești aici</h2></div>
            <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
              <div data-home-reveal className="flex min-h-[360px] flex-col justify-between rounded-[1.75rem] bg-[#dce1c0] p-7 sm:p-10 lg:p-12">
                <div><MailIcon aria-hidden className="size-8 text-[#536546]" /><p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-[#667755]">Scrie-ne direct</p><h3 className="mt-4 max-w-[16ch] text-3xl font-semibold leading-tight tracking-[-.06em] sm:text-5xl">O conversație bună începe cu un mesaj.</h3></div>
                <a href="mailto:contact@speocristal.ro" className="mt-12 w-fit max-w-full break-all border-b border-[#526443] pb-2 text-lg font-semibold tracking-[-.035em] text-[#34452e] transition hover:text-[#667755] sm:text-3xl">contact@speocristal.ro ↗</a>
              </div>
              <div data-home-reveal className="flex min-h-[360px] flex-col justify-between rounded-[1.75rem] bg-white p-7 sm:p-10 lg:p-12">
                <div><MapPinIcon aria-hidden className="size-8 text-[#71815f]" /><p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-[#778262]">De unde pornim</p><h3 className="mt-4 text-4xl font-semibold leading-[1.02] tracking-[-.06em] sm:text-5xl">Oradea<span className="text-[#a8b58a]">.</span></h3><p className="mt-5 max-w-sm text-base leading-7 text-[#657064]">De aici pornim spre lumea subterană, cu oameni care împărtășesc aceeași curiozitate.</p></div>
                <Link href="/istorie" className="mt-12 inline-flex w-fit items-center gap-3 border-b border-[#899574] pb-2 text-sm font-bold text-[#303e2b] transition hover:gap-5">Descoperă povestea clubului <span aria-hidden>↗</span></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
