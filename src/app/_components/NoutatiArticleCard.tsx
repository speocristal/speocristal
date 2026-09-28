import Link from "next/link";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import {
  noutateCover,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
  type NoutateEntry,
} from "@/lib/noutati";
import { COMPACT_CAROUSEL_IMAGE_CLASS } from "@/app/_components/noutati-compact-carousel";
import { cn } from "@/lib/utils";

type NoutatiArticleCardProps = {
  entry: NoutateEntry;
  index: number;
  featured?: boolean;
  variant?: "default" | "compact";
  /** Dimensiune fixă în carusel (doar mobil). */
  carouselFixedSize?: boolean;
  className?: string;
};

export function NoutatiArticleCard({
  entry,
  index,
  featured = false,
  variant = "default",
  carouselFixedSize = false,
  className,
}: NoutatiArticleCardProps) {
  const date = noutateDataAfisata(entry);
  const cover = noutateCover(entry);
  const eagerImage = index < 3;
  const compact = variant === "compact";
  const fixedCarousel = compact && carouselFixedSize;

  return (
    <li
      className={cn(
        "min-w-0 h-full",
        featured && !compact ? "sm:col-span-2 lg:col-span-2" : "",
        className,
      )}
    >
      <Link
        href={noutatePublicPath(entry)}
        aria-label={`Citește articolul: ${entry.titlu}`}
        className={cn(
          "group h-full overflow-hidden bg-white transition-shadow duration-500 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348]",
          compact ? "flex flex-col rounded-[1.25rem] sm:rounded-[1.5rem]" : "block rounded-[1.5rem]",
          featured && !compact ? "lg:grid lg:grid-cols-2" : "",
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
              className={cn(
                "absolute inset-0 flex items-end bg-[radial-gradient(circle_at_75%_25%,#76805d,#354030_45%,#222b21)] text-white/15",
                fixedCarousel ? "p-3 text-3xl font-semibold tracking-[-.08em]" : "p-6 text-6xl font-semibold tracking-[-.1em]",
              )}
            >
              CR.
            </div>
          )}
          {!compact ? (
            <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
              {entry.etichete[0] || "Jurnal"}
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
            <time
              dateTime={date.toISOString().slice(0, 10)}
              className={cn(
                "font-semibold uppercase tracking-[.1em] text-[#81896d]",
                fixedCarousel
                  ? "text-[11px] tracking-[.08em] sm:text-xs sm:tracking-[.1em]"
                  : compact
                    ? "text-[10px] sm:text-xs"
                    : "text-[11px] tracking-[.14em]",
              )}
            >
              {noutateDateFormatter.format(date)}
            </time>
            <h3
              className={cn(
                "font-semibold leading-[1.08] tracking-[-.045em] text-[#283025]",
                fixedCarousel
                  ? "mt-0.5 line-clamp-2 text-[14px] leading-snug sm:mt-2 sm:line-clamp-none sm:text-lg"
                  : compact
                    ? "mt-1.5 text-[15px] sm:mt-2 sm:text-lg"
                    : "mt-4",
                !compact && (featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"),
              )}
            >
              {entry.titlu}
            </h3>
            {!compact && entry.subtitlu ? (
              <p className="mt-2 text-sm font-medium leading-6 text-[#55604b] sm:text-base">{entry.subtitlu}</p>
            ) : null}
            {!compact ? (
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#657064]">
                {noutateExcerpt(entry, featured ? 200 : 130)}
              </p>
            ) : null}
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 self-start font-bold text-[#303e2b]",
              compact
                ? fixedCarousel
                  ? "shrink-0 text-[12px] sm:pt-4 sm:text-xs"
                  : "mt-auto shrink-0 pt-3 text-[11px] sm:pt-4 sm:text-xs"
                : "mt-6 gap-2 border-b border-[#899574] pb-1.5 text-sm",
            )}
          >
            {compact ? "Citește" : "Citește articolul"}{" "}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </span>
        </article>
      </Link>
    </li>
  );
}
