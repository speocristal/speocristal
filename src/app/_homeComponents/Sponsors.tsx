import { ArrowUpRight } from "lucide-react";
import type { HomeSponsorItem } from "@/lib/home-data";
import { SponsorsCarousel } from "./SponsorsCarousel";

type SponsorsProps = {
  sponsors: HomeSponsorItem[];
};

export function Sponsors({ sponsors }: SponsorsProps) {
  const hasDemoLinks = sponsors.some((s) => s.href?.includes("example.com"));

  return (
    <section
      id="sponsori"
      className="scroll-mt-24 overflow-x-clip bg-[#293328] text-white"
      aria-labelledby="sponsori-heading"
    >
      <div data-home-reveal className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-32 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#dce1b0]">04 / Sponsori și parteneri</p>
          <h2 id="sponsori-heading" className="mt-5 max-w-[13ch] text-5xl font-semibold leading-[.96] tracking-[-.075em] sm:text-7xl">
            Împreună mergem mai departe<span className="text-[#dce1b0]">.</span>
          </h2>
        </div>
        <p className="max-w-md text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
          Mulțumim celor care ne susțin și ne ajută să continuăm explorările și activitățile clubului.
          Prietenii care ne sunt alături fac parte din fiecare aventură.
        </p>
      </div>

      <SponsorsCarousel sponsors={sponsors} />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#dce1b0]">Fii alături de noi</p>
          <p className="mt-2 max-w-2xl text-base leading-7 text-white/80 sm:leading-8">
            Vrei să susții activitatea clubului? Ai și tu un loc în echipa noastră! Fii explorator alături
            de noi, de acasă sau din birou. Sprijinul tău ne ajută să explorăm și să protejăm peșterile.
          </p>
        </div>
        <a
          href="mailto:contact@speocristal.ro?subject=Parteneriat%20-%20Clubul%20de%20Speologie%20Cristal%20Oradea"
          className="inline-flex min-h-12 w-fit items-center gap-5 rounded-full bg-[#dce1b0] px-6 text-sm font-bold text-[#293328] transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Hai să vorbim <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
    </section>
  );
}
