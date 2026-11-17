"use client";

import { useMemo, useState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import type { ArticolMembruEntry } from "@/lib/articol-membru";
import type { PesteraClubLinkSummary } from "@/lib/articol-membru-pesteri-club-data";
import {
  articoleMembruListFiltersActive,
  collectArticolMembruFilterYears,
  collectIntocmitFilterOptions,
  collectPesteraFilterOptionsFromArticole,
  defaultArticoleMembruListFilters,
  filterArticoleMembruEntries,
  pesteriByArticolFromRecord,
  type ArticoleMembruListFilters,
} from "@/lib/articole-membru-list-filters";
import { RapoarteListFilterMultiSelect } from "../rapoarte/RapoarteListFilterMultiSelect";
import { ArticoleMembruListPanel } from "./ArticoleMembruListPanel";

type ArticoleMembruListWithFiltersProps = {
  entries: ArticolMembruEntry[];
  pesteriByArticolRecord: Record<number, PesteraClubLinkSummary[]>;
  basePath: string;
  sessionUserId: string;
  listContext: "panel" | "member";
  canModerate: boolean;
  pesteriLinkBasePath?: string;
  emptyHint?: string;
};

export function ArticoleMembruListWithFilters({
  entries,
  pesteriByArticolRecord,
  basePath,
  sessionUserId,
  listContext,
  canModerate,
  pesteriLinkBasePath,
  emptyHint,
}: ArticoleMembruListWithFiltersProps) {
  const [filters, setFilters] = useState<ArticoleMembruListFilters>(() =>
    defaultArticoleMembruListFilters(),
  );

  const pesteriByArticol = useMemo(
    () => pesteriByArticolFromRecord(pesteriByArticolRecord),
    [pesteriByArticolRecord],
  );

  const years = useMemo(() => collectArticolMembruFilterYears(entries), [entries]);
  const yearOptions = useMemo(() => {
    const ids = new Set(years.map(String));
    ids.add(String(new Date().getFullYear()));
    return [...ids]
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ id: year, label: year }));
  }, [years]);

  const pesteraOptions = useMemo(
    () =>
      collectPesteraFilterOptionsFromArticole(pesteriByArticol).map((pestera) => ({
        id: String(pestera.id),
        label: pestera.nume,
      })),
    [pesteriByArticol],
  );

  const intocmitOptions = useMemo(() => collectIntocmitFilterOptions(entries), [entries]);

  const filteredEntries = useMemo(
    () => filterArticoleMembruEntries(entries, filters, pesteriByArticol),
    [entries, filters, pesteriByArticol],
  );

  const filtersActive = articoleMembruListFiltersActive(filters);

  const listProps = {
    basePath,
    sessionUserId,
    listContext,
    canModerate,
    pesteriByArticol,
    pesteriLinkBasePath,
    emptyHint,
  };

  if (entries.length === 0) {
    return <ArticoleMembruListPanel entries={entries} {...listProps} />;
  }

  return (
    <div className="space-y-4">
      <AdminBentoTile className="rapoarte-filters relative z-20 gap-4 overflow-visible p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <RapoarteListFilterMultiSelect
            id="articole-filter-year"
            label="An"
            emptyLabel="Toți anii"
            allOptionLabel="Toți anii"
            options={yearOptions}
            value={filters.years}
            onChange={(yearsSelected) => setFilters((f) => ({ ...f, years: yearsSelected }))}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="articole-filter-pestera"
            label="Peșteră"
            emptyLabel="Toate peșterile"
            searchPlaceholder="Nume peșteră…"
            options={pesteraOptions}
            value={filters.pesteraIds}
            onChange={(pesteraIds) => setFilters((f) => ({ ...f, pesteraIds }))}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="articole-filter-intocmit"
            label="Întocmit"
            emptyLabel="Toți autorii"
            searchPlaceholder="Nume…"
            options={intocmitOptions}
            value={filters.intocmitKeys}
            onChange={(intocmitKeys) => setFilters((f) => ({ ...f, intocmitKeys }))}
            className="min-w-0 w-full"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          <p className="text-xs text-muted-foreground" aria-live="polite" aria-atomic="true">
            <span className="font-semibold tabular-nums text-foreground">
              {filteredEntries.length}
            </span>
            {" din "}
            {entries.length} {entries.length === 1 ? "articol" : "articole"}
          </p>
          {filtersActive ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFilters(defaultArticoleMembruListFilters())}
            >
              Resetează filtre
            </Button>
          ) : null}
        </div>
      </AdminBentoTile>

      {filteredEntries.length === 0 ? (
        <AdminBentoTile className="items-center py-12 text-center text-sm text-muted-foreground">
          Niciun articol nu corespunde filtrelor alese.
        </AdminBentoTile>
      ) : (
        <ArticoleMembruListPanel entries={filteredEntries} {...listProps} />
      )}
    </div>
  );
}