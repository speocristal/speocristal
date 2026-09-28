"use client";

import { NoutatiArticleCard } from "@/app/_components/NoutatiArticleCard";
import { usePublicInfiniteList } from "@/app/_components/usePublicInfiniteList";
import { noutateCover, type NoutateEntry } from "@/lib/noutati";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type NoutatiInfiniteListingProps = {
  initialEntries: NoutateEntry[];
  total: number;
};

export function NoutatiInfiniteListing({ initialEntries, total }: NoutatiInfiniteListingProps) {
  const { entries, hasMore, loading, error, sentinelRef, loadMore } = usePublicInfiniteList(
    initialEntries,
    total,
    "/api/public/noutati",
  );
  const placeholderIndices = getPlaceholderIndices(entries, noutateCover);

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {entries.map((entry, index) => (
          <NoutatiArticleCard key={entry.id} entry={entry} index={index} placeholderIndex={placeholderIndices[index]} featured={index === 0} />
        ))}
      </ul>

      {hasMore ? (
        <div ref={sentinelRef} className="flex min-h-16 items-center justify-center pt-8" aria-live="polite">
          {loading ? (
            <p className="text-sm text-[#687362]">Se încarcă mai multe articole…</p>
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
