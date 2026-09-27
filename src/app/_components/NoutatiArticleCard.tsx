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

type NoutatiArticleCardProps = {
  entry: NoutateEntry;
  index: number;
  featured?: boolean;
};

export function NoutatiArticleCard({ entry, index, featured = false }: NoutatiArticleCardProps) {
  const date = noutateDataAfisata(entry);
  const cover = noutateCover(entry);
  const eagerImage = index < 3;

  return (
    <li className={featured ? "sm:col-span-2 lg:col-span-2" : ""}>
      <Link
        href={noutatePublicPath(entry)}
        aria-label={`Citește articolul: ${entry.titlu}`}
        className={`group block h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_-28px_rgba(27,36,25,.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] ${featured ? "lg:grid lg:grid-cols-2" : ""}`}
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
              className="absolute inset-0 flex items-end bg-[radial-gradient(circle_at_75%_25%,#76805d,#354030_45%,#222b21)] p-6 text-6xl font-semibold tracking-[-.1em] text-white/15"
            >
              CR.
            </div>
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-[#263024]/65 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white backdrop-blur-md">
            {entry.etichete[0] || "Jurnal"}
          </span>
        </div>
        <article className={`flex h-full flex-col p-5 sm:p-6 ${featured ? "lg:justify-between lg:p-8" : ""}`}>
          <div>
            <div className="flex items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[.14em] text-[#81896d]">
              <time dateTime={date.toISOString().slice(0, 10)}>{noutateDateFormatter.format(date)}</time>
              <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3
              className={`mt-4 font-semibold leading-[1.06] tracking-[-.045em] text-[#283025] ${featured ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"}`}
            >
              {entry.titlu}
            </h3>
            {entry.subtitlu ? (
              <p className="mt-2 text-sm font-medium leading-6 text-[#55604b] sm:text-base">{entry.subtitlu}</p>
            ) : null}
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#657064]">
              {noutateExcerpt(entry, featured ? 200 : 130)}
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 self-start border-b border-[#899574] pb-1.5 text-sm font-bold text-[#303e2b]">
            Citește articolul{" "}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </span>
        </article>
      </Link>
    </li>
  );
}
