import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { HomeSponsorItem } from "@/lib/home-data";
import { isPublicStorageImageUrl } from "@/lib/storage-images";
import { PAGINI_HERO_BUCKET } from "@/lib/pagini-hero";

type SponsorsProps = {
  sponsors: HomeSponsorItem[];
};

export function Sponsors({ sponsors }: SponsorsProps) {
  const hasDemoLinks = sponsors.some((s) => s.href?.includes("example.com"));

  return (
    <section id="sponsori" className="scroll-mt-24 bg-[#293328] text-white" aria-labelledby="sponsori-heading">
      <div data-home-reveal className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-32 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#dce1b0]">04 / Sponsori</p>
          <h2 id="sponsori-heading" className="mt-5 max-w-[13ch] text-5xl font-semibold leading-[.96] tracking-[-.075em] sm:text-7xl">
            Împreună mergem mai departe<span className="text-[#dce1b0]">.</span>
          </h2>
        </div>
        <p className="max-w-sm text-base leading-7 text-white/70 sm:text-lg">
          Partenerii au locul lor în povestea explorărilor noastre. Mai jos este o propunere de prezentare a logo-urilor.
        </p>
      </div>

      {sponsors.length > 0 ? (
        <ul
          className="grid grid-cols-2 border-l border-t border-white/15 md:grid-cols-3 xl:grid-cols-6"
          aria-label="Sponsori"
        >
          {sponsors.map((sponsor) => {
            const href = sponsor.href?.trim() || "#";
            const external = href.startsWith("http");
            const optimizable =
              sponsor.logoUrl && isPublicStorageImageUrl(sponsor.logoUrl, PAGINI_HERO_BUCKET);

            const inner = (
              <>
                {sponsor.logoUrl ? (
                  optimizable ? (
                    <div className="relative h-12 w-full max-w-[140px]">
                      <Image
                        src={sponsor.logoUrl}
                        alt=""
                        fill
                        sizes="140px"
                        className="object-contain object-center transition-opacity duration-300 group-hover:opacity-90"
                      />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- URL extern
                    <img
                      src={sponsor.logoUrl}
                      alt=""
                      className="max-h-12 max-w-[140px] object-contain"
                    />
                  )
                ) : (
                  <span className="text-xl font-extrabold tracking-[-.075em] sm:text-2xl">{sponsor.name}</span>
                )}
                {sponsor.logoUrl ? (
                  <span className="sr-only">{sponsor.name}</span>
                ) : null}
                {external ? (
                  <ArrowUpRight
                    aria-hidden
                    className="absolute right-4 top-4 size-4 opacity-50 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                ) : null}
              </>
            );

            return (
              <li key={sponsor.id} data-home-reveal className="min-w-0 border-b border-r border-white/15">
                {external ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${sponsor.name} — site partener`}
                    className="group relative flex min-h-44 flex-col items-center justify-center gap-4 px-4 py-8 text-center transition-colors duration-300 hover:bg-[#dce1b0] hover:text-[#293328] focus-visible:bg-[#dce1b0] focus-visible:text-[#293328] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white sm:min-h-52"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="relative flex min-h-44 flex-col items-center justify-center gap-4 px-4 py-8 text-center sm:min-h-52">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#dce1b0]">Parteneriate</p>
          <p className="mt-2 text-base text-white/80">Vrei să susții activitatea clubului?</p>
        </div>
        <a
          href="mailto:contact@speocristal.ro?subject=Parteneriat%20-%20Club%20Speologic%20Cristal"
          className="inline-flex min-h-12 w-fit items-center gap-5 rounded-full bg-[#dce1b0] px-6 text-sm font-bold text-[#293328] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Hai să vorbim <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
      {hasDemoLinks ? (
        <p className="mx-auto max-w-7xl px-5 pb-8 text-xs text-white/45 sm:px-8 lg:px-10">
          Unele linkuri sunt demonstrative — actualizează sponsorii din admin.
        </p>
      ) : null}
    </section>
  );
}
