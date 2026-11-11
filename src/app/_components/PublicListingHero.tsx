import Link from "next/link";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import type { PaginaHeroContent, PaginaHeroSlug } from "@/lib/pagini-hero";
import { cn } from "@/lib/utils";

const VARIANTS: Record<
  Exclude<PaginaHeroSlug, "acasa">,
  {
    sectionClass: string;
    gradientClass: string;
    imageClassName?: string;
    headingMaxCh?: string;
  }
> = {
  noutati: {
    sectionClass: "bg-[#2b3428]",
    gradientClass:
      "bg-[linear-gradient(90deg,rgba(23,30,22,.82)_0%,rgba(23,30,22,.42)_65%,rgba(23,30,22,.2)_100%)]",
    imageClassName: "object-center",
  },
  pesteri: {
    sectionClass: "bg-[#252d25]",
    gradientClass:
      "bg-[linear-gradient(90deg,rgba(18,25,21,.84)_0%,rgba(18,25,21,.42)_65%,rgba(18,25,21,.22)_100%)]",
    imageClassName: "object-[center_40%]",
  },
  istorie: {
    sectionClass: "bg-[#253026]",
    gradientClass:
      "bg-[linear-gradient(90deg,rgba(18,25,21,.85)_0%,rgba(18,25,21,.45)_70%,rgba(18,25,21,.25)_100%)]",
    headingMaxCh: "max-w-[11ch]",
    imageClassName: undefined,
  },
  contact: {
    sectionClass: "bg-[#253026]",
    gradientClass:
      "bg-[linear-gradient(90deg,rgba(18,25,21,.83)_0%,rgba(18,25,21,.46)_65%,rgba(18,25,21,.27)_100%)]",
    headingMaxCh: "max-w-[11ch]",
    imageClassName: "object-[center_42%]",
  },
  evenimente: {
    sectionClass: "bg-[#2a3228]",
    gradientClass:
      "bg-[linear-gradient(90deg,rgba(22,28,21,.84)_0%,rgba(22,28,21,.44)_65%,rgba(22,28,21,.22)_100%)]",
    imageClassName: "object-center",
  },
};

type PublicListingHeroProps = {
  slug: Exclude<PaginaHeroSlug, "acasa">;
  hero: PaginaHeroContent;
  headingId: string;
};

function CtaLink({
  text,
  href,
  primary = true,
}: {
  text: string;
  href: string;
  primary?: boolean;
}) {
  const className = cn(
    "inline-flex min-h-12 cursor-pointer items-center rounded-full px-6 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
    primary
      ? "bg-white text-[#283025] hover:bg-[#e3e7c0]"
      : "border border-white/50 bg-white/10 text-white backdrop-blur-md hover:bg-white/20",
  );
  const isExternal = href.startsWith("http");
  const arrow = href.startsWith("mailto:") || isExternal ? "↗" : "↘";

  if (href.startsWith("/") || href.startsWith("mailto:")) {
    return (
      <Link data-hero-reveal href={href} className={className}>
        {text} <span aria-hidden className="ml-5">{arrow}</span>
      </Link>
    );
  }

  return (
    <a
      data-hero-reveal
      href={href}
      className={className}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {text} <span aria-hidden className="ml-5">{arrow}</span>
    </a>
  );
}

export function PublicListingHero({ slug, hero, headingId }: PublicListingHeroProps) {
  const variant = VARIANTS[slug];
  const headingClass = variant.headingMaxCh ?? "max-w-[10ch]";

  return (
    <section
      className={`relative min-h-[620px] w-full overflow-hidden text-white sm:min-h-[680px] ${variant.sectionClass}`}
      aria-labelledby={headingId}
    >
      <PlaceholderImage
        src={hero.imagineSrc}
        tone="forest"
        priority
        alt={hero.imagine_alt}
        className="absolute inset-0 size-full"
        imageClassName={variant.imageClassName}
        sizes="(max-width: 1920px) 100vw, 1920px"
      />
      <div aria-hidden className={`absolute inset-0 ${variant.gradientClass}`} />
      <div className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-between px-6 pb-9 pt-32 sm:min-h-[680px] sm:px-10 sm:pb-12 sm:pt-40 lg:px-14">
        <div>
          <p
            data-hero-reveal
            className="text-xs font-bold uppercase tracking-[.22em] text-[#e2e3ba]"
          >
            {hero.eticheta}
          </p>
          <h1
            data-hero-reveal
            id={headingId}
            className={`mt-7 ${headingClass} text-[clamp(4rem,10vw,9rem)] font-semibold leading-[.9] tracking-[-.08em]`}
          >
            {hero.titlu}
            <span className="text-[#dfe4b2]">{hero.titlu_sufix}</span>
          </h1>
          <p
            data-hero-reveal
            className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-xl"
          >
            {hero.descriere}
          </p>
          {hero.cta_text || (hero.cta2_text && hero.cta2_href) ? (
            <div
              data-hero-reveal
              className="mt-9 flex max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap"
            >
              {hero.cta_text ? (
                <CtaLink text={hero.cta_text} href={hero.cta_href} primary={false} />
              ) : null}
              {hero.cta2_text && hero.cta2_href ? (
                <CtaLink text={hero.cta2_text} href={hero.cta2_href} primary={false} />
              ) : null}
            </div>
          ) : null}
        </div>
        <div
          data-hero-reveal
          className="flex items-center justify-between gap-4 border-t border-white/30 pt-5 text-xs font-semibold uppercase tracking-[.16em] text-white/80"
        >
          <span>{hero.footer_stanga}</span>
          <span aria-hidden>↓</span>
        </div>
      </div>
    </section>
  );
}
