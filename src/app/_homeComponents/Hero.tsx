import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { CLUB_NAME } from "@/lib/club";
import { photos } from "./photos";

export function Hero() {
  return (
    <section id="acasa" className="relative mx-3 h-svh overflow-hidden rounded-[1.75rem] bg-[#333728] text-white sm:mx-5 sm:rounded-[2.25rem] lg:mx-7" aria-labelledby="acasa-heading">
      <PlaceholderImage src={photos.caverFlare} tone="forest" priority alt="Speolog în lumina caldă de la intrarea unei peșteri" className="absolute inset-0 size-full" imageClassName="object-[55%_center]" sizes="100vw" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,24,18,.55)_0%,rgba(32,32,20,.14)_35%,rgba(24,26,18,.73)_100%)]" />
      <div className="relative flex h-full flex-col justify-center px-6 pb-28 pt-24 text-center sm:px-12 sm:pb-32 sm:pt-28 lg:pb-24">
        <p data-hero-reveal className="mx-auto mb-5 max-w-[min(100%,28rem)] rounded-full border border-white/35 bg-white/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[.16em] text-white/95 backdrop-blur-md sm:text-xs sm:tracking-[.22em]">{CLUB_NAME}</p>
        <h1 data-hero-reveal id="acasa-heading" className="mx-auto max-w-[12ch] text-[clamp(3rem,8.4vw,8.8rem)] font-semibold leading-[.88] tracking-[-.085em] text-white">Dincolo de<br /><span className="font-display font-normal italic tracking-[-.06em] text-[#e0dfa9]">suprafață.</span></h1>
        <p data-hero-reveal className="mx-auto mt-6 max-w-lg text-sm leading-6 text-white/90 sm:mt-7 sm:text-lg sm:leading-8">Explorăm peșteri, învățăm unii de la alții și descoperim ce se ascunde sub munte.</p>
        <div data-hero-reveal className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8">
          <Link href="#despre" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#24271e] transition hover:bg-[#e6e7d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Descoperă clubul <span aria-hidden className="ml-4 flex size-7 items-center justify-center rounded-full bg-[#dfe3b4]">↗</span></Link>
          <Link href="/contact" className="inline-flex min-h-12 items-center rounded-full border border-white/50 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Vino cu noi</Link>
        </div>
      </div>
      <div data-hero-reveal className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-3 sm:inset-x-9 sm:bottom-9">
        <div className="max-w-[215px] rounded-[1.3rem] border border-white/25 bg-white/10 p-4 text-left backdrop-blur-lg sm:max-w-[260px] sm:p-5"><span className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#e4e5bd]">În peșteră</span><p className="mt-2 text-sm font-medium leading-5 text-white sm:text-base">Curiozitatea ne duce mai departe.</p></div>
        <a href="#despre" className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20">Derulează <span aria-hidden>↓</span></a>
      </div>
    </section>
  );
}
