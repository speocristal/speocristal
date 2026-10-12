"use client";

import { useMemo, useState } from "react";
import { NoutatiArticleCard } from "@/app/_components/NoutatiArticleCard";
import { NoutatiCategorieFilters } from "@/app/_components/NoutatiCategorieFilters";
import { usePublicInfiniteList } from "@/app/_components/usePublicInfiniteList";
import {
  noutateCover,
  type NoutatiCategorieFacet,
  type NoutateCategorie,
  type NoutateEntry,
} from "@/lib/noutati";
import { getPlaceholderIndices } from "@/components/ui/card-placeholder";

type NoutatiListingSectionProps = {
  initialEntries: NoutateEntry[];
  totalAll: number;
  categorii: NoutatiCategorieFacet[];
};

export function NoutatiListingSection({
  initialEntries,
  totalAll,
  categorii,
}: NoutatiListingSectionProps) {
  const [activeCategorie, setActiveCategorie] = useState<NoutateCategorie | null>(null);
  const filterParams = useMemo(
    () => (activeCategorie ? { categorie: activeCategorie } : undefined),
    [activeCategorie],
  );

  const { entries, total, hasMore, loading, error, sentinelRef, loadMore } =
    usePublicInfiniteList(initialEntries, totalAll, "/api/public/noutati", filterParams);

  const placeholderIndices = getPlaceholderIndices(entries, noutateCover);
  const countLabel = `${total} ${total === 1 ? "articol" : "articole"}`;

  return (
    <>
      <div
        data-home-reveal
        className="mb-12 flex flex-col justify-between gap-5 border-b border-[#cdd2be] pb-8 sm:mb-14 sm:flex-row sm:items-end"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#778262]">01 / Din jurnal</p>
          <h2 id="articole-heading" className="mt-4 text-4xl font-semibold leading-[1] tracking-[-.065em] sm:text-6xl">
            Ultimele însemnări
          </h2>
          <NoutatiCategorieFilters
            facets={categorii}
            active={activeCategorie}
            onChange={setActiveCategorie}
            totalAll={totalAll}
            className="mt-6"
          />
        </div>
        <p className="shrink-0 text-sm text-[#687362]" aria-live="polite">
          {countLabel}
        </p>
      </div>

      <div className={loading && entries.length === 0 ? "opacity-60" : undefined}>
        {entries.length === 0 && !loading ? (
          <p className="rounded-[1.75rem] border border-dashed border-[#b7bfa8] bg-white px-7 py-16 text-center text-[#5c6859]">
            Niciun articol în această categorie.
          </p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {entries.map((entry, index) => (
              <NoutatiArticleCard
                key={entry.id}
                entry={entry}
                index={index}
                placeholderIndex={placeholderIndices[index]}
                featured={index === 0 && activeCategorie === null}
              />
            ))}
          </ul>
        )}
      </div>

      {loading && entries.length > 0 ? (
        <p className="mt-6 text-center text-sm text-[#687362]" aria-live="polite">
          Se actualizează lista…
        </p>
      ) : null}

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
            className="mt-3 cursor-pointer text-sm font-bold text-[#303e2b] underline underline-offset-4"
          >
            Încearcă din nou
          </button>
        </div>
      ) : null}
    </>
  );
}
