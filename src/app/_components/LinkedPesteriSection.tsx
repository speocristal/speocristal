import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { pesteraCover, pesteraExcerpt, pesteraPublicPath, type PesteraEntry } from "@/lib/pesteri";

type LinkedPesteriSectionProps = {
  pesteri: PesteraEntry[];
  className?: string;
};

export function LinkedPesteriSection({ pesteri, className }: LinkedPesteriSectionProps) {
  if (pesteri.length === 0) {
    return null;
  }

  return (
    <aside className={className}>
      <h2 className="text-sm tracking-[0.18em] text-ink-500 uppercase">Peșteri menționate</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {pesteri.map((pestera) => {
          const cover = pesteraCover(pestera);

          return (
            <li key={pestera.id}>
              <Link
                href={pesteraPublicPath(pestera)}
                className="group flex overflow-hidden rounded-2xl bg-paper-50 shadow-card transition-shadow hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink-900"
              >
                {cover ? (
                  <div className="aspect-square w-28 shrink-0 overflow-hidden bg-ink-900/5 sm:w-32">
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
                  {pestera.locatie ? (
                    <p className="inline-flex items-center gap-1 text-xs text-ink-500">
                      <MapPinIcon className="size-3 shrink-0" aria-hidden />
                      <span className="truncate">{pestera.locatie}</span>
                    </p>
                  ) : null}
                  <span className="font-display text-lg leading-snug text-ink-900 group-hover:text-ink-700">
                    {pestera.titlu}
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm leading-6 text-ink-600">
                    {pesteraExcerpt(pestera, 100)}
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
