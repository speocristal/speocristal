import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { CardPlaceholder } from "@/components/ui/card-placeholder";
import {
  evenimentCover,
  evenimentExcerpt,
  evenimentPublicPath,
  formatEvenimentDataScurta,
  formatEvenimentOra,
  type EvenimentEntry,
} from "@/lib/evenimente";
import { cn } from "@/lib/utils";

type EvenimentCardProps = {
  entry: EvenimentEntry;
  index: number;
  placeholderIndex?: number;
  featured?: boolean;
  headingLevel?: 2 | 3;
  className?: string;
};

export function EvenimentCard({
  entry,
  index,
  placeholderIndex = index,
  featured = false,
  headingLevel = 3,
  className,
}: EvenimentCardProps) {
  const cover = evenimentCover(entry);
  const eagerImage = index < 3;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <li
      className={cn(
        "min-w-0 h-full",
        featured ? "sm:col-span-2 lg:col-span-2" : "",
        className,
      )}
    >
      <Link
        href={evenimentPublicPath(entry)}
        aria-label={`Vezi evenimentul: ${entry.titlu}`}
        className={cn(
          "group h-full overflow-hidden bg-white transition-shadow duration-500 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348]",
          "block rounded-[1.5rem]",
          featured ? "lg:grid lg:grid-cols-[1.25fr_.75fr]" : "",
        )}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-[#354030]",
            featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[340px]" : "aspect-[16/10]",
          )}
        >
          {cover ? (
            <PublicStorageImage
              src={cover}
              alt=""
              priority={featured}
              loading={eagerImage ? "eager" : "lazy"}
              sizes={
                featured
                  ? "(max-width: 1024px) 100vw, 66vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              className="transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none"
            />
          ) : (
            <CardPlaceholder index={placeholderIndex} />
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
            Eveniment
          </span>
        </div>
        <article
          className={cn(
            "flex h-full flex-col p-5 sm:p-6",
            featured ? "lg:justify-between lg:p-8" : "",
          )}
        >
          <div>
            <time
              dateTime={`${entry.data_inceput}T${entry.ora_inceput.slice(0, 5)}`}
              className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#81896d]"
            >
              {formatEvenimentDataScurta(entry)} · {formatEvenimentOra(entry.ora_inceput)}
            </time>
            <Heading
              className={cn(
                "mt-4 font-semibold leading-[1.08] tracking-[-.045em] text-[#283025]",
                featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl",
              )}
            >
              {entry.titlu}
            </Heading>
            {entry.locatie?.trim() ? (
              <p className="mt-3 inline-flex max-w-full items-start gap-2 text-sm font-medium text-[#687362]">
                <MapPinIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                {entry.locatie.trim()}
              </p>
            ) : null}
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#657064]">
              {evenimentExcerpt(entry, featured ? 200 : 130)}
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 self-start border-b border-[#899574] pb-1.5 text-sm font-bold text-[#303e2b]">
            Vezi detalii{" "}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </span>
        </article>
      </Link>
    </li>
  );
}
