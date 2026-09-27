import type { ReactNode } from "react";
import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import type { PaginaHeroContent } from "@/lib/pagini-hero";

type PublicHomeHeroProps = {
  hero: PaginaHeroContent;
};

const CTA_BASE =
  "inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-w-[11.5rem] sm:w-auto";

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
    ? `${CTA_BASE} bg-white text-[#24271e] hover:bg-[#e6e7d0]`
    : `${CTA_BASE} border border-white/55 bg-white/12 text-white backdrop-blur-md hover:bg-white/22`;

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
      className="relative h-svh w-full overflow-hidden bg-[#333728] text-white"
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
        <h1
          data-hero-reveal
          id="acasa-heading"
          className="mx-auto max-w-[min(100%,20ch)] text-[clamp(2.35rem,6.5vw,5rem)] font-semibold leading-[1.02] tracking-[-.045em] text-white sm:max-w-[22ch] sm:text-[clamp(2.85rem,7.2vw,5.75rem)]"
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
          className="mx-auto mt-6 flex w-full max-w-[min(100%,22rem)] flex-col gap-3 sm:mt-8 sm:max-w-none sm:w-auto sm:flex-row sm:justify-center"
        >
          {hero.cta_text ? (
            <CtaLink href={hero.cta_href} primary>
              {hero.cta_text}
              <span aria-hidden className="text-base leading-none opacity-80">
                ↗
              </span>
            </CtaLink>
          ) : null}
          {hero.cta2_text && hero.cta2_href ? (
            <CtaLink href={hero.cta2_href}>
              {hero.cta2_text}
              <span aria-hidden className="text-base leading-none opacity-80">
                ↗
              </span>
            </CtaLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
