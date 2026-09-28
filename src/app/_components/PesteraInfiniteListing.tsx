"use client";

import { PesteraListingCard } from "@/app/_components/PesteraListingCard";
import { usePublicInfiniteList } from "@/app/_components/usePublicInfiniteList";
import { pesteraCover, type PesteraEntry } from "@/lib/pesteri";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type PesteraInfiniteListingProps = {
  initialEntries: PesteraEntry[];
  total: number;
};

export function PesteraInfiniteListing({ initialEntries, total }: PesteraInfiniteListingProps) {
  const { entries, hasMore, loading, error, sentinelRef, loadMore } = usePublicInfiniteList(
    initialEntries,
    total,
    "/api/public/pesteri",
  );
  const placeholderIndices = getPlaceholderIndices(entries, pesteraCover);

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {entries.map((entry, index) => (
          <PesteraListingCard key={entry.id} entry={entry} index={index} placeholderIndex={placeholderIndices[index]} featured={index === 0} />
        ))}
      </ul>

      {hasMore ? (
        <div ref={sentinelRef} className="flex min-h-16 items-center justify-center pt-8" aria-live="polite">
          {loading ? (
            <p className="text-sm text-[#687362]">Se încarcă mai multe peșteri…</p>
          ) : (
            <span className="sr-only">Zonă de încărcare automată la scroll</span>
          )}
        </div>
      ) : null}

      {error ? (
        <div className="mt-6 text-center">
          <p className="text-sm text-red-800" role="alert">
            {error}
          </p>
          <button
            type="button"
            onClick={() => void loadMore()}
            className="mt-3 text-sm font-bold text-[#303e2b] underline underline-offset-4"
          >
            Încearcă din nou
          </button>
        </div>
      ) : null}
    </>
  );
}
