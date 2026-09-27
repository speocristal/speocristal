import type { ReactNode } from "react";
import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import type { PaginaHeroContent } from "@/lib/pagini-hero";

type PublicHomeHeroProps = {
  hero: PaginaHeroContent;
};

function CtaLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  const primaryClass =
    "inline-flex min-h-12 items-center rounded-full bg-white px-6 text-sm font-bold text-[#24271e] transition hover:bg-[#e6e7d0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
  const secondaryClass =
    "inline-flex min-h-12 items-center rounded-full border border-white/50 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={primary ? primaryClass : secondaryClass}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={primary ? primaryClass : secondaryClass}>
      {children}
    </a>
  );
}

export function PublicHomeHero({ hero }: PublicHomeHeroProps) {
  return (
    <section
      id="acasa"
      className="relative mx-3 h-svh overflow-hidden rounded-[1.75rem] bg-[#333728] text-white sm:mx-5 sm:rounded-[2.25rem] lg:mx-7"
      aria-labelledby="acasa-heading"
    >
      <PlaceholderImage
        src={hero.imagineSrc}
        tone="forest"
        priority
        alt={hero.imagine_alt}
        className="absolute inset-0 size-full"
        imageClassName="object-[55%_center]"
        sizes="100vw"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(21,24,18,.55)_0%,rgba(32,32,20,.14)_35%,rgba(24,26,18,.73)_100%)]"
      />
      <div className="relative flex h-full flex-col justify-center px-6 pb-28 pt-24 text-center sm:px-12 sm:pb-32 sm:pt-28 lg:pb-24">
        <p
          data-hero-reveal
          className="mx-auto mb-5 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[.22em] text-white/95 backdrop-blur-md sm:text-xs"
        >
          {hero.eticheta}
        </p>
        <h1
          data-hero-reveal
          id="acasa-heading"
          className="mx-auto max-w-[12ch] text-[clamp(3rem,8.4vw,8.8rem)] font-semibold leading-[.88] tracking-[-.085em] text-white"
        >
          {hero.titlu}
          {hero.titlu_linie2 ? (
            <>
              <br />
              <span className="font-display font-normal italic tracking-[-.06em] text-[#e0dfa9]">
                {hero.titlu_linie2}
              </span>
            </>
          ) : null}
        </h1>
        <p
          data-hero-reveal
          className="mx-auto mt-6 max-w-lg text-sm leading-6 text-white/90 sm:mt-7 sm:text-lg sm:leading-8"
        >
          {hero.descriere}
        </p>
        <div
          data-hero-reveal
          className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-8"
        >
          {hero.cta_text ? (
            <CtaLink href={hero.cta_href} primary>
              {hero.cta_text}{" "}
              <span
                aria-hidden
                className="ml-4 flex size-7 items-center justify-center rounded-full bg-[#dfe3b4]"
              >
                ↗
              </span>
            </CtaLink>
          ) : null}
          {hero.cta2_text && hero.cta2_href ? (
            <CtaLink href={hero.cta2_href}>{hero.cta2_text}</CtaLink>
          ) : null}
        </div>
      </div>
      <div
        data-hero-reveal
        className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-3 sm:inset-x-9 sm:bottom-9"
      >
        {hero.card_eticheta || hero.card_text ? (
          <div className="max-w-[215px] rounded-[1.3rem] border border-white/25 bg-white/10 p-4 text-left backdrop-blur-lg sm:max-w-[260px] sm:p-5">
            {hero.card_eticheta ? (
              <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#e4e5bd]">
                {hero.card_eticheta}
              </span>
            ) : null}
            {hero.card_text ? (
              <p className="mt-2 text-sm font-medium leading-5 text-white sm:text-base">
                {hero.card_text}
              </p>
            ) : null}
          </div>
        ) : (
          <div aria-hidden />
        )}
        <a
          href="#despre"
          className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-4 py-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
        >
          Derulează <span aria-hidden>↓</span>
        </a>
      </div>
    </section>
  );
}
