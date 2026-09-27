import Link from "next/link";
import { MapPinIcon } from "lucide-react";
import { pesteraCover, pesteraPublicPath, type PesteraEntry } from "@/lib/pesteri";

type LinkedPesteriSectionProps = {
  pesteri: PesteraEntry[];
  className?: string;
};

export function LinkedPesteriSection({ pesteri, className }: LinkedPesteriSectionProps) {
  if (pesteri.length === 0) {
    return null;
  }

  return (
    <aside data-home-reveal className={className}>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">Din arhiva clubului</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-[-.06em] sm:text-5xl">Peșteri menționate</h2>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {pesteri.map((pestera) => {
          const cover = pesteraCover(pestera);

          return (
            <li key={pestera.id} className="min-h-0">
              <Link
                href={pesteraPublicPath(pestera)}
                className="group flex h-32 overflow-hidden rounded-[1.5rem] bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#596348] sm:h-36"
              >
                {cover ? (
                  <div className="h-full w-28 shrink-0 overflow-hidden bg-[#293328] sm:w-32">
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
                  {pestera.locatie ? (
                    <p className="inline-flex items-center gap-1 text-xs text-[#81896d]">
                      <MapPinIcon className="size-3 shrink-0" aria-hidden />
                      <span className="truncate">{pestera.locatie}</span>
                    </p>
                  ) : null}
                  <span className="mt-1 line-clamp-2 text-xl font-semibold leading-tight tracking-[-.04em] text-[#283025]">
                    {pestera.titlu}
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
