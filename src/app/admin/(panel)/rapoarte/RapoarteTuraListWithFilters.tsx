"use client";

import { useMemo, useState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import { membriPickerLabel } from "@/lib/member/picker";
import type { MembruRow } from "@/lib/member/data";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import {
  collectPesteraFilterOptions,
  collectRaportTuraFilterYears,
  EMPTY_RAPOARTE_TURA_LIST_FILTERS,
  filterRapoarteTuraEntries,
  pesteriByRaportFromRecord,
  rapoarteTuraListFiltersActive,
  type RapoarteTuraListFilters,
} from "@/lib/rapoarte-tura-list-filters";
import { RapoarteTuraListPanel } from "./RapoarteTuraListPanel";

const selectClassName =
  "h-9 min-w-[9rem] max-w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type RapoarteTuraListWithFiltersProps = {
  entries: RaportTuraEntry[];
  pesteriByRaportRecord: Record<number, PesteraClubLinkSummary[]>;
  membriForParticipant: Pick<MembruRow, "id" | "email" | "nume" | "prenume">[];
  basePath: string;
  canEdit: boolean;
  canDelete?: boolean;
  pesteriLinkBasePath?: string;
};

export function RapoarteTuraListWithFilters({
  entries,
  pesteriByRaportRecord,
  membriForParticipant,
  basePath,
  canEdit,
  canDelete,
  pesteriLinkBasePath,
}: RapoarteTuraListWithFiltersProps) {
  const [filters, setFilters] = useState<RapoarteTuraListFilters>(
    EMPTY_RAPOARTE_TURA_LIST_FILTERS,
  );

  const pesteriByRaport = useMemo(
    () => pesteriByRaportFromRecord(pesteriByRaportRecord),
    [pesteriByRaportRecord],
  );

  const years = useMemo(() => collectRaportTuraFilterYears(entries), [entries]);
  const pesteraOptions = useMemo(
    () => collectPesteraFilterOptions(pesteriByRaport),
    [pesteriByRaport],
  );

  const participantOptions = useMemo(
    () =>
      [...membriForParticipant]
        .map((m) => ({
          id: m.id,
          label: membriPickerLabel(m),
        }))
        .filter((m) => m.label.trim())
        .sort((a, b) => a.label.localeCompare(b.label, "ro")),
    [membriForParticipant],
  );

  const filteredEntries = useMemo(
    () => filterRapoarteTuraEntries(entries, filters, pesteriByRaport, membriForParticipant),
    [entries, filters, pesteriByRaport, membriForParticipant],
  );

  const filtersActive = rapoarteTuraListFiltersActive(filters);

  if (entries.length === 0) {
    return (
      <RapoarteTuraListPanel
        entries={entries}
        pesteriByRaport={pesteriByRaport}
        basePath={basePath}
        canEdit={canEdit}
        canDelete={canDelete}
        pesteriLinkBasePath={pesteriLinkBasePath}
      />
    );
  }

  return (
    <div className="space-y-4">
      <AdminBentoTile className="gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-1.5">
            <label htmlFor="rapoarte-filter-year" className="text-xs font-medium text-muted-foreground">
              An
            </label>
            <select
              id="rapoarte-filter-year"
              className={selectClassName}
              value={filters.year}
              onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}
            >
              <option value="">Toți anii</option>
              {years.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-1.5">
            <label
              htmlFor="rapoarte-filter-pestera"
              className="text-xs font-medium text-muted-foreground"
            >
              Peșteră
            </label>
            <select
              id="rapoarte-filter-pestera"
              className={selectClassName}
              value={filters.pesteraId}
              onChange={(e) => setFilters((f) => ({ ...f, pesteraId: e.target.value }))}
            >
              <option value="">Toate peșterile</option>
              {pesteraOptions.map((pestera) => (
                <option key={pestera.id} value={String(pestera.id)}>
                  {pestera.nume}
                </option>
              ))}
            </select>
          </div>

          <div className="grid min-w-[10rem] flex-1 gap-1.5 sm:max-w-xs">
            <label
              htmlFor="rapoarte-filter-participant"
              className="text-xs font-medium text-muted-foreground"
            >
              Participant
            </label>
            <select
              id="rapoarte-filter-participant"
              className={cnSelectWide()}
              value={filters.participantId}
              onChange={(e) => setFilters((f) => ({ ...f, participantId: e.target.value }))}
            >
              <option value="">Toți participanții</option>
              {participantOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {filtersActive ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mb-0.5"
              onClick={() => setFilters(EMPTY_RAPOARTE_TURA_LIST_FILTERS)}
            >
              Resetează filtre
            </Button>
          ) : null}
        </div>

        {filtersActive ? (
          <p className="text-sm text-muted-foreground">
            {filteredEntries.length} din {entries.length}{" "}
            {entries.length === 1 ? "raport" : "rapoarte"}
          </p>
        ) : null}
      </AdminBentoTile>

      {filteredEntries.length === 0 ? (
        <AdminBentoTile className="items-center py-12 text-center text-sm text-muted-foreground">
          Niciun raport nu corespunde filtrelor alese.
        </AdminBentoTile>
      ) : (
        <RapoarteTuraListPanel
          entries={filteredEntries}
          pesteriByRaport={pesteriByRaport}
          basePath={basePath}
          canEdit={canEdit}
          canDelete={canDelete}
          pesteriLinkBasePath={pesteriLinkBasePath}
        />
      )}
    </div>
  );
}

function cnSelectWide() {
  return `${selectClassName} w-full min-w-0`;
}
