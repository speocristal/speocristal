import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { PublicStorageImage } from "@/app/_components/PublicStorageImage";
import { pesteraCover, pesteraExcerpt, pesteraPublicPath, type PesteraEntry } from "@/lib/pesteri";

type PesteraListingCardProps = {
  entry: PesteraEntry;
  index: number;
  featured?: boolean;
};

export function PesteraListingCard({ entry, index, featured = false }: PesteraListingCardProps) {
  const cover = pesteraCover(entry);
  const eagerImage = index < 3;

  return (
    <li className={featured ? "sm:col-span-2 lg:col-span-2" : ""}>
      <Link
        href={pesteraPublicPath(entry)}
        aria-label={`Descoperă peștera: ${entry.titlu}`}
        className={`group block h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] ${featured ? "lg:grid lg:grid-cols-[1.25fr_.75fr]" : ""}`}
      >
        <div
          className={`relative overflow-hidden bg-[#354030] ${featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[340px]" : "aspect-[16/10]"}`}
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
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,#758164,#354030_45%,#1e281e)]"
            />
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
            Peșteră
          </span>
        </div>
        <article className={`flex h-full flex-col p-5 sm:p-6 ${featured ? "lg:justify-between lg:p-8" : ""}`}>
          <div>
            <h2
              className={`font-semibold leading-[1.06] tracking-[-.045em] text-[#283025] ${featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}
            >
              {entry.titlu}
            </h2>
            {entry.locatie ? (
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#687362]">
                <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
                {entry.locatie}
              </p>
            ) : null}
            <p className="mt-3 line-clamp-4 text-sm leading-6 text-[#657064]">
              {pesteraExcerpt(entry, featured ? 200 : 130)}
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 self-start border-b border-[#899574] pb-1.5 text-sm font-bold text-[#303e2b]">
            Descoperă peștera{" "}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </span>
        </article>
      </Link>
    </li>
  );
}
