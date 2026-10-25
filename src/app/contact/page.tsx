import type { Metadata } from "next";
import { ArrowDownRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PublicListingHero } from "@/app/_components/PublicListingHero";
import { PublicSiteFooter } from "@/app/_homeComponents/PublicSiteFooter";
import { HomeHeader } from "@/app/_homeComponents/HomeHeader";
import { HomeMotion } from "@/app/_homeComponents/HomeMotion";
import { getContactPublicInfo } from "@/lib/contact-data";
import { getPaginaHero } from "@/lib/pagini-hero-data";
import { ContactForm } from "./ContactForm";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";

const address = "Piața 1 Decembrie 4–6, 410068 Oradea";
const mapQuery = encodeURIComponent("Piața 1 Decembrie 4-6, Oradea, România");
const mapEmbedUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`;

function telHref(telefon: string) {
  const digits = telefon.replace(/\D/g, "");
  if (!digits) {
    return "#";
  }
  if (digits.startsWith("40")) {
    return `tel:+${digits}`;
  }
  if (digits.startsWith("0")) {
    return `tel:+4${digits}`;
  }
  return `tel:+${digits}`;
}

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getPaginaHero("contact");
  return {
    title: hero.meta_title?.trim() || "Contact",
    description:
      hero.meta_description?.trim() ||
      "Scrie Clubului de Speologie Cristal Oradea.",
  };
}

export default async function ContactPage() {
  const [hero, contactInfo] = await Promise.all([
    getPaginaHero("contact"),
    getContactPublicInfo(),
  ]);

  return (
    <div className="overflow-x-clip bg-[#f5f3ed] text-[#283025]">
      <HomeMotion />
      <HomeHeader />
      <main id="continut">
        <PublicListingHero
          slug="contact"
          hero={{
            ...hero,
            cta2_text: "Scrie-ne pe WhatsApp",
            cta2_href: contactInfo.whatsappHref,
          }}
          headingId="contact-heading"
        />

        <section
          id="mesaj"
          className="scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
          aria-labelledby="contact-details-heading"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 grid gap-7 border-b border-[#cdd2be] pb-10 lg:mb-14 lg:grid-cols-[1.25fr_.75fr] lg:items-end">
              <div data-home-reveal>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">
                  01 / Hai să ne cunoaștem
                </p>
                <h2
                  id="contact-details-heading"
                  className="mt-5 max-w-[14ch] text-4xl font-semibold leading-[.98] tracking-[-.07em] sm:text-6xl lg:text-7xl"
                >
                  Orice explorare începe cu un salut.
                </h2>
              </div>
              <p data-home-reveal className="max-w-md text-base leading-8 text-[#687362] lg:justify-self-end">
                Ai o întrebare sau o propunere de colaborare? Ne poți scrie prin formular sau pe e-mail. Dacă preferi să vorbim, sună-ne. Ne-ar face plăcere să te cunoaștem.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(19rem,.7fr)] lg:gap-6">
              <div
                data-home-reveal
                className="rounded-[2rem] border border-[#e1e4d8] bg-white p-6 shadow-[0_24px_65px_-52px_rgba(27,36,25,.4)] sm:p-10 lg:p-12"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-[#e8edda] text-[#44583b]">
                  <Mail aria-hidden className="size-5" />
                </span>
                <p className="mt-9 text-xs font-bold uppercase tracking-[.2em] text-[#778262]">
                  Scrie-ne
                </p>
                <h3 className="mt-3 max-w-[18ch] text-3xl font-semibold leading-[1.08] tracking-[-.06em] sm:text-4xl">
                  Spune-ne ce te interesează.
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[#687362] sm:text-base">
                  Lasă-ne un mesaj și îți răspundem cât de curând putem.
                </p>
                <div className="mt-9 border-t border-[#e3e7dc] pt-8 sm:mt-10 sm:pt-10">
                  <ContactForm />
                </div>
              </div>

              <aside
                data-home-reveal
                className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[2rem] bg-[#2b392d] p-7 text-white sm:p-10 lg:p-11"
                aria-label="Contact direct și locație"
              >
                <CaveBackdrop variant="ceiling" bats className="-right-20 -top-7 h-80 w-[27rem] text-[#dce4b7] opacity-20" />
                <div className="relative">
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-[#dce4b7]">
                    Sau direct pe email
                  </p>
                  <h3 className="mt-7 max-w-[12ch] text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-5xl">
                    Păstrăm legătura<span className="text-[#dce4b7]">.</span>
                  </h3>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="mt-9 inline-flex max-w-full items-center gap-2 break-all border-b border-white/45 pb-2 text-lg font-medium text-white transition hover:border-[#dce4b7] hover:text-[#dce4b7] sm:text-xl"
                  >
                    {contactInfo.email}
                    <ArrowUpRight aria-hidden className="size-5 shrink-0" />
                  </a>
                </div>
                <div className="relative mt-12 border-t border-white/25 pt-6">
                  <p className="text-xs font-bold uppercase tracking-[.18em] text-[#dce4b7]">
                    Sau sună-ne direct
                  </p>
                  <div className="mt-5 space-y-5">
                    {contactInfo.persoane.map((contact, index) => (
                      <div key={contact.id} className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            <span className="mr-2 text-xs text-[#dce4b7]/70">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            {contact.nume}
                          </p>
                          <a
                            href={telHref(contact.telefon)}
                            aria-label={`Sună ${contact.nume} la ${contact.telefon}`}
                            className="mt-1 inline-block text-lg font-medium text-[#dce4b7] underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white"
                          >
                            {contact.telefon}
                          </a>
                        </div>
                        <Phone aria-hidden className="size-4 shrink-0 text-[#dce4b7]" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative mt-12 border-t border-white/25 pt-6">
                  <p className="text-sm font-semibold leading-snug text-white">
                    Din Oradea, spre peșteri
                  </p>
                  <p className="mt-3 text-sm leading-6 text-white/75">
                    În fiecare joi ne adunăm, facem planuri și pregătim următoarele explorări.
                    Scrie-ne sau sună-ne dacă vrei să vii să ne cunoști.
                  </p>
                  <a
                    href="#locatie"
                    className="mt-6 inline-flex cursor-pointer items-center gap-3 text-sm font-semibold text-white transition hover:gap-4 hover:text-[#dce4b7]"
                  >
                    Vezi pe hartă <ArrowDownRight aria-hidden className="size-4" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section
          id="locatie"
          className="scroll-mt-20 bg-[#dfe4cb] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
          aria-labelledby="contact-map-heading"
        >
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(17rem,.68fr)_minmax(0,1.32fr)] lg:items-center lg:gap-14">
            <div data-home-reveal>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#667552]">
                02 / Unde ne găsești
              </p>
              <h2
                id="contact-map-heading"
                className="mt-5 max-w-[11ch] text-4xl font-semibold leading-[.98] tracking-[-.07em] sm:text-6xl"
              >
                Ne întâlnim în Oradea.
              </h2>
              <p className="mt-7 max-w-sm text-base leading-8 text-[#54614f]">
                Vrei să vii să ne cunoști? Scrie-ne sau sună-ne înainte. Găsești mai jos adresa, iar
                harta te ajută să ajungi la noi.
              </p>
              <div className="mt-9 flex items-start gap-4 border-t border-[#aab596] pt-6">
                <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-[#485e3f]" />
                <address className="not-italic text-lg font-semibold leading-7 tracking-[-.03em]">
                  {address}
                </address>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-9 inline-flex min-h-12 items-center gap-5 rounded-full bg-[#293328] px-6 text-sm font-bold text-white transition hover:bg-[#4d6047] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#293328]"
              >
                Deschide traseul <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </div>

            <div data-home-reveal className="overflow-hidden rounded-[2rem] border border-white/70 bg-[#cdd6bb] shadow-[0_28px_75px_-55px_rgba(24,43,26,.5)]">
              <iframe
                title={`Hartă Google Maps — ${address}`}
                src={mapEmbedUrl}
                className="block h-[390px] w-full border-0 sm:h-[480px] lg:h-[560px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-6 py-5 text-sm sm:px-8">
                <span className="font-semibold text-[#33422f]">Oradea · Bihor · România</span>
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-[#536847] transition hover:text-[#293328]">
                  Vezi în Google Maps <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
