"use client";

import type { NoutatiCategorieFacet, NoutateCategorie } from "@/lib/noutati";
import { cn } from "@/lib/utils";

const badgeBase =
  "cursor-pointer rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#596348]";

type NoutatiCategorieFiltersProps = {
  facets: NoutatiCategorieFacet[];
  active: NoutateCategorie | null;
  onChange: (value: NoutateCategorie | null) => void;
  totalAll: number;
  className?: string;
};

export function NoutatiCategorieFilters({
  facets,
  active,
  onChange,
  totalAll,
  className,
}: NoutatiCategorieFiltersProps) {
  if (facets.length <= 1) {
    return null;
  }

  return (
    <div
      className={cn("flex flex-wrap gap-2 sm:gap-2.5", className)}
      role="group"
      aria-label="Filtrează după tip"
    >
      <FilterBadge
        label="Toate"
        pressed={active === null}
        onClick={() => onChange(null)}
        count={totalAll}
      />
      {facets.map((facet) => (
        <FilterBadge
          key={facet.value}
          label={facet.label}
          pressed={active === facet.value}
          onClick={() => onChange(facet.value)}
          count={facet.count}
        />
      ))}
    </div>
  );
}

function FilterBadge({
  label,
  pressed,
  onClick,
  count,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        badgeBase,
        pressed
          ? "border border-[#283025]/30 bg-[#293328] text-white shadow-sm"
          : "border border-[#cdd2be] bg-white text-[#283025] hover:border-[#899574] hover:bg-[#f5f3ed]",
      )}
    >
      {label}
      <span className="ml-1.5 tabular-nums opacity-75">({count})</span>
    </button>
  );
}
