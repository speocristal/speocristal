import Link from "next/link";
import {
  noutateCover,
  noutateDataAfisata,
  noutateDateFormatter,
  noutateExcerpt,
  noutatePublicPath,
  type NoutateEntry,
} from "@/lib/noutati";

type LinkedNoutatiSectionProps = {
  noutati: NoutateEntry[];
  className?: string;
};

export function LinkedNoutatiSection({ noutati, className }: LinkedNoutatiSectionProps) {
  if (noutati.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className}>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Mai departe în jurnal</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">Noutăți despre această peșteră</h2>
      <ul className="mt-10 grid gap-5 md:grid-cols-2">
        {noutati.map((noutate) => {
          const data = noutateDataAfisata(noutate);
          const cover = noutateCover(noutate);

          return (
            <li key={noutate.id}>
              <Link
                href={noutatePublicPath(noutate)}
                className="group flex h-full overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348]"
              >
                {cover ? (
                  <div className="w-28 shrink-0 overflow-hidden bg-[#293328] sm:w-40">
                    {/* eslint-disable-next-line @next/next/no-img-element -- storage */}
                    <img
                      src={cover}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col justify-center p-5">
                  <time dateTime={data.toISOString().slice(0, 10)} className="text-xs font-semibold uppercase tracking-[.1em] text-[#81896d]">
                    {noutateDateFormatter.format(data)}
                  </time>
                  <span className="mt-2 text-xl font-semibold leading-tight tracking-[-.04em] text-[#283025]">
                    {noutate.titlu}
                  </span>
                  <span className="mt-2 line-clamp-2 text-sm leading-6 text-[#657064]">
                    {noutateExcerpt(noutate, 120)}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
