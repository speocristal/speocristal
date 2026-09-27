import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon, MapPinIcon } from "lucide-react";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { HomeFooter } from "@/app/_homeComponents/HomeFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { ContactForm } from "./ContactForm";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("contact");
  return {
    title: hero.meta_title?.trim() || "Contact",
    description:
      hero.meta_description?.trim() ||
      "Scrie Clubului Speologic Cristal din Oradea.",
  };
}

export default async function ContactPage() {
  const hero = await getPaginaHero("contact");
  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero slug="contact" hero={hero} headingId="contact-heading" />

        <section className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12" aria-labelledby="contact-details-heading">
          <div className="mx-auto max-w-7xl">
            <div data-home-reveal className="mb-12 border-b border-[#cdd2be] pb-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Primul pas</p><h2 id="contact-details-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">Ne găsești aici</h2></div>
            <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
              <div
                data-home-reveal
                className="rounded-[1.75rem] bg-white p-7 shadow-[0_18px_55px_-40px_rgba(27,36,25,.25)] sm:p-10 lg:p-12"
              >
                <MailIcon aria-hidden className="size-8 text-[#536546]" />
                <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-[#667755]">
                  Formular
                </p>
                <h3 className="mt-4 max-w-[18ch] text-3xl font-semibold leading-tight tracking-[-.06em] text-[#293328] sm:text-4xl">
                  Trimite-ne un mesaj.
                </h3>
                <p className="mt-4 max-w-md text-base leading-7 text-[#657064]">
                  Răspundem de obicei în câteva zile. Poți scrie și direct la{" "}
                  <a
                    href="mailto:speocristal@gmail.com"
                    className="font-semibold text-[#34452e] underline decoration-[#899574]/50 underline-offset-2 hover:text-[#667755]"
                  >
                    speocristal@gmail.com
                  </a>
                  .
                </p>
                <div className="mt-10">
                  <ContactForm />
                </div>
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
