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
    <aside className={className}>
      <h2 className="text-sm tracking-[0.18em] text-ink-500 uppercase">Noutăți despre această peșteră</h2>
      <ul className="mt-6 grid gap-4">
        {noutati.map((noutate) => {
          const data = noutateDataAfisata(noutate);
          const cover = noutateCover(noutate);

          return (
            <li key={noutate.id}>
              <Link
                href={noutatePublicPath(noutate)}
                className="group flex overflow-hidden rounded-2xl bg-paper-50 shadow-card transition-shadow hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-900"
              >
                {cover ? (
                  <div className="aspect-[4/3] w-32 shrink-0 overflow-hidden bg-ink-900/5 sm:w-40">
                    {/* eslint-disable-next-line @next/next/no-img-element -- storage */}
                    <img
                      src={cover}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col justify-center p-5">
                  <time dateTime={data.toISOString().slice(0, 10)} className="text-xs text-ink-500">
                    {noutateDateFormatter.format(data)}
                  </time>
                  <span className="mt-1 font-display text-xl leading-snug text-ink-900 group-hover:text-ink-700">
                    {noutate.titlu}
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm leading-6 text-ink-600">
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
