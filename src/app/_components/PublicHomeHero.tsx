import type { ReactNode } from "react";
import { PrefetchOnIntentLink } from "@/app/_components/PrefetchOnIntentLink";
import { HomeHeroVideoLayer } from "@/app/_components/HomeHeroVideoLayer";
import {
  HOME_HERO_POSTER_PATH,
  HOME_HERO_POSTER_SIZES,
  HOME_HERO_POSTER_SRCSET,
} from "@/lib/home-hero-media";
import type { PaginaHeroContent } from "@/lib/pagini-hero";

type PublicHomeHeroProps = {
  hero: PaginaHeroContent;
};

const CTA_BASE =
  "site-hero-glass-button inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-sm font-semibold transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-14";

function CtaLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  const className = `${CTA_BASE} ${primary ? "site-hero-glass-button--primary" : "site-hero-glass-button--secondary"}`;

  if (href.startsWith("/")) {
    return (
      <PrefetchOnIntentLink href={href} className={className}>
        {children}
      </PrefetchOnIntentLink>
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
    <>
      <link
        rel="preload"
        as="image"
        type="image/webp"
        imageSrcSet={HOME_HERO_POSTER_SRCSET}
        imageSizes={HOME_HERO_POSTER_SIZES}
        fetchPriority="high"
      />
    <section
      id="acasa"
      className="relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-[#172019] text-white"
      aria-labelledby="acasa-heading"
    >
      <div className="absolute inset-0 z-0 size-full overflow-hidden bg-[#172019]">
        {/* <img> nativ cu srcset: WebP deja comprimat, fără /_next/image; telefonul primește 768w (~13KB). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HOME_HERO_POSTER_PATH}
          srcSet={HOME_HERO_POSTER_SRCSET}
          sizes={HOME_HERO_POSTER_SIZES}
          alt={hero.imagine_alt}
          width={1280}
          height={720}
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[54%_center] lg:object-center"
        />
        <HomeHeroVideoLayer />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(16,24,19,.96)_0%,rgba(19,26,20,.72)_52%,rgba(17,22,17,.24)_100%),linear-gradient(0deg,rgba(13,19,15,.86)_0%,transparent_35%)] lg:bg-[linear-gradient(90deg,rgba(16,24,19,.96)_0%,rgba(19,26,20,.84)_35%,rgba(17,22,17,.13)_85%),linear-gradient(0deg,rgba(13,19,15,.78)_0%,transparent_28%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 pb-28 pt-36 sm:px-10 sm:pb-32 sm:pt-40 lg:px-16 lg:pb-28 lg:pt-36">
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
    </section>
    </>
  );
}
