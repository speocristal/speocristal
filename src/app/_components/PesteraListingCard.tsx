import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { pesteraCover, pesteraExcerpt, pesteraPublicPath, type PesteraEntry } from "@/lib/pesteri";
import { COMPACT_CAROUSEL_IMAGE_CLASS } from "@/app/_components/noutati-compact-carousel";
import { cn } from "@/lib/utils";
import { CaveBackdrop } from "@/components/ui/cave-backdrop";

type PesteraListingCardProps = {
  entry: PesteraEntry;
  index: number;
  featured?: boolean;
  headingLevel?: 2 | 3;
  /** Card vertical dens (ex. peșteri menționate în noutăți). */
  variant?: "default" | "compact";
  /** Dimensiune fixă în carusel (doar mobil). */
  carouselFixedSize?: boolean;
  className?: string;
};

export function PesteraListingCard({
  entry,
  index,
  featured = false,
  headingLevel = 2,
  variant = "default",
  carouselFixedSize = false,
  className,
}: PesteraListingCardProps) {
  const cover = pesteraCover(entry);
  const eagerImage = index < 3;
  const compact = variant === "compact";
  const fixedCarousel = compact && carouselFixedSize;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <li
      className={cn(
        "min-w-0 h-full",
        featured && !compact ? "sm:col-span-2 lg:col-span-2" : "",
        className,
      )}
    >
      <Link
        href={pesteraPublicPath(entry)}
        aria-label={`Descoperă peștera: ${entry.titlu}`}
        className={cn(
          "group h-full overflow-hidden bg-white transition-shadow duration-500 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348]",
          compact ? "flex flex-col rounded-[1.25rem] sm:rounded-[1.5rem]" : "block rounded-[1.5rem]",
          featured && !compact ? "lg:grid lg:grid-cols-[1.25fr_.75fr]" : "",
        )}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-[#354030]",
            fixedCarousel
              ? COMPACT_CAROUSEL_IMAGE_CLASS
              : compact
                ? "aspect-[4/3]"
                : featured
                  ? "aspect-[16/10] lg:aspect-auto lg:min-h-[340px]"
                  : "aspect-[16/10]",
          )}
        >
          {cover ? (
            <PublicStorageImage
              src={cover}
              alt=""
              priority={featured && !compact}
              loading={eagerImage ? "eager" : "lazy"}
              sizes={
                compact
                  ? "(max-width: 640px) 45vw, (max-width: 1024px) 33vw, 25vw"
                  : featured
                    ? "(max-width: 1024px) 100vw, 66vw"
                    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              className="transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none"
            />
          ) : (
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#758164,#354030_45%,#1e281e)]"
            >
              <CaveBackdrop className="inset-0 size-full text-[#dce1b7] opacity-40" />
            </div>
          )}
          {!compact ? (
            <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
              Peșteră
            </span>
          ) : null}
        </div>
        <article
          className={cn(
            "flex flex-col",
            fixedCarousel
              ? "min-h-0 flex-1 justify-between p-2 sm:p-4"
              : compact
                ? "min-h-0 flex-1 p-3 sm:p-4"
                : "h-full p-5 sm:p-6",
            featured && !compact ? "lg:justify-between lg:p-8" : "",
          )}
        >
          <div className={cn(compact && !fixedCarousel && "min-h-0 flex-1", fixedCarousel && "shrink-0")}>
            <Heading
              className={cn(
                "font-semibold leading-[1.08] tracking-[-.045em] text-[#283025]",
                fixedCarousel
                  ? "line-clamp-2 text-[16px] leading-snug sm:text-lg"
                  : compact
                    ? "text-[15px] sm:text-lg"
                    : featured
                      ? "text-2xl sm:text-4xl"
                      : "text-xl sm:text-2xl",
              )}
            >
              {entry.titlu}
            </Heading>
            {entry.locatie?.trim() ? (
              <p
                className={cn(
                  "inline-flex max-w-full items-start gap-1 text-[#687362]",
                  fixedCarousel
                    ? "mt-0.5 text-[13px] leading-snug sm:mt-2 sm:gap-1.5 sm:text-xs"
                    : compact
                      ? "mt-1.5 text-[10px] leading-snug sm:mt-2 sm:gap-1.5 sm:text-xs"
                      : "mt-3 gap-2 text-sm font-medium",
                )}
              >
                <MapPinIcon
                  className={cn(
                    "shrink-0",
                    fixedCarousel ? "mt-px size-2 sm:size-3" : compact ? "mt-px size-2.5 sm:size-3" : "size-3.5",
                  )}
                  aria-hidden
                />
                <span className={cn((compact || fixedCarousel) && "line-clamp-2 [overflow-wrap:anywhere]")}>
                  {entry.locatie.trim()}
                </span>
              </p>
            ) : null}
            {!compact ? (
              <p className="mt-3 line-clamp-4 text-sm leading-6 text-[#657064]">
                {pesteraExcerpt(entry, featured ? 200 : 130)}
              </p>
            ) : null}
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 self-start font-bold text-[#303e2b]",
              compact
                ? fixedCarousel
                  ? "shrink-0 text-[14px] sm:pt-4 sm:text-xs"
                  : "mt-auto shrink-0 pt-3 text-[11px] sm:pt-4 sm:text-xs"
                : "mt-6 gap-2 border-b border-[#899574] pb-1.5 text-sm",
            )}
          >
            {compact ? "Vezi peștera" : "Descoperă peștera"}{" "}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </span>
        </article>
      </Link>
    </li>
  );
}
