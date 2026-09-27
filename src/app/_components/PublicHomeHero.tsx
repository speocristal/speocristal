import type { ReactNode } from "react";
import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import type { PaginaHeroContent } from "@/lib/pagini-hero";

type PublicHomeHeroProps = {
  hero: PaginaHeroContent;
};

const CTA_BASE =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-14";

function CtaLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  const className = primary
    ? `${CTA_BASE} bg-[#e5e7c5] text-[#263026] hover:bg-white hover:shadow-[0_12px_36px_rgba(0,0,0,.18)]`
    : `${CTA_BASE} border border-white/45 bg-white/5 text-white backdrop-blur-sm hover:border-white hover:bg-white/15`;

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

export function PublicHomeHero({ hero }: PublicHomeHeroProps) {
  return (
    <section
      id="acasa"
      className="relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-[#172019] text-white"
      aria-labelledby="acasa-heading"
    >
      <PlaceholderImage
        src={hero.imagineSrc}
        tone="forest"
        priority
        alt={hero.imagine_alt}
        className="absolute inset-0 -z-20 size-full"
        imageClassName="object-[54%_center] lg:object-center"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(16,24,19,.96)_0%,rgba(19,26,20,.72)_52%,rgba(17,22,17,.24)_100%),linear-gradient(0deg,rgba(13,19,15,.86)_0%,transparent_35%)] lg:bg-[linear-gradient(90deg,rgba(16,24,19,.96)_0%,rgba(19,26,20,.84)_35%,rgba(17,22,17,.13)_85%),linear-gradient(0deg,rgba(13,19,15,.78)_0%,transparent_28%)]"
      />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 pb-28 pt-36 sm:px-10 sm:pb-32 sm:pt-40 lg:px-16 lg:pb-28 lg:pt-36">
        <div className="max-w-[900px]">
          <p
            data-hero-reveal
            className="mb-7 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.25em] text-[#dce3b8] sm:text-xs"
          >
            <span aria-hidden className="h-px w-8 bg-[#dce3b8] sm:w-12" />
            {hero.eticheta}
          </p>
          <h1
            data-hero-reveal
            id="acasa-heading"
            className="max-w-[14ch] text-[clamp(3.15rem,7vw,6.7rem)] font-semibold leading-[.96] tracking-[-.07em] text-white"
          >
            {hero.titlu}
            {hero.titlu_linie2 ? (
              <span className="mt-1 block font-display text-[.88em] font-normal italic leading-[1.08] tracking-[-.07em] text-[#e2e4bc] sm:mt-2">
                {hero.titlu_linie2}
              </span>
            ) : null}
          </h1>
          <p
            data-hero-reveal
            className="mt-7 max-w-[31rem] text-sm leading-7 text-white/80 sm:mt-9 sm:text-base sm:leading-8"
          >
            {hero.descriere}
          </p>
          {(hero.cta_text || (hero.cta2_text && hero.cta2_href)) && (
            <div
              data-hero-reveal
              className="mt-7 flex max-w-sm flex-col gap-3 sm:mt-9 sm:max-w-none sm:flex-row sm:flex-wrap"
            >
              {hero.cta_text ? (
                <CtaLink href={hero.cta_href} primary>
                  {hero.cta_text}
                  <span aria-hidden className="text-lg font-normal leading-none">↗</span>
                </CtaLink>
              ) : null}
              {hero.cta2_text && hero.cta2_href ? (
                <CtaLink href={hero.cta2_href}>
                  {hero.cta2_text}
                  <span aria-hidden className="text-lg font-normal leading-none">↗</span>
                </CtaLink>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <div
        data-hero-reveal
        className="absolute inset-x-6 bottom-0 mx-auto flex max-w-[1312px] items-center justify-between border-t border-white/25 py-5 text-[10px] font-semibold uppercase tracking-[.2em] text-white/70 sm:inset-x-10 sm:py-6 sm:text-xs lg:inset-x-16"
      >
        <span className="max-w-[70%] truncate">00 <span className="mx-2 text-white/35">/</span> {hero.footer_stanga || "Cristal · Oradea"}</span>
        <a
          href="#despre"
          aria-label="Explorează mai jos, spre secțiunea despre club"
          className="group inline-flex items-center gap-3 rounded-sm transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span className="hidden sm:inline">Explorează mai jos</span>
          <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-full border border-white/35 text-base leading-none transition group-hover:translate-y-1 group-hover:border-white sm:size-10">
            ↓
          </span>
        </a>
      </div>
    </section>
  );
}
