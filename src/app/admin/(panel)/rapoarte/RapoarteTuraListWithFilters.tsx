"use client";

import { useMemo, useState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import { membriPickerLabel } from "@/lib/member/picker";
import type { MembruRow } from "@/lib/member/data";
import type { RaportTuraEntry } from "@/lib/rapoarte-tura";
import type { PesteraClubLinkSummary } from "@/lib/rapoarte-tura-pesteri-club-data";
import {
  collectIntocmitFilterOptions,
  collectPesteraFilterOptions,
  collectRaportTuraFilterYears,
  EMPTY_RAPOARTE_TURA_LIST_FILTERS,
  filterRapoarteTuraEntries,
  pesteriByRaportFromRecord,
  rapoarteTuraListFiltersActive,
  type RapoarteTuraListFilters,
} from "@/lib/rapoarte-tura-list-filters";
import { RapoarteListFilterMultiSelect } from "./RapoarteListFilterMultiSelect";
import { RapoarteTuraListPanel } from "./RapoarteTuraListPanel";

const selectClassName =
  "h-9 w-full min-w-0 max-w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:min-w-[9rem] sm:w-auto";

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
    () =>
      collectPesteraFilterOptions(pesteriByRaport).map((pestera) => ({
        id: String(pestera.id),
        label: pestera.nume,
      })),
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

  const intocmitOptions = useMemo(
    () => collectIntocmitFilterOptions(entries),
    [entries],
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
      <AdminBentoTile className="relative z-20 gap-4 overflow-visible p-4 sm:p-5">
        <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-end">
          <div className="grid min-w-0 gap-1.5 sm:w-auto">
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

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-pestera"
            label="Peșteră"
            emptyLabel="Toate peșterile"
            searchPlaceholder="Nume peșteră…"
            options={pesteraOptions}
            value={filters.pesteraIds}
            onChange={(pesteraIds) => setFilters((f) => ({ ...f, pesteraIds }))}
            className="min-w-0 w-full sm:w-[300px] sm:max-w-[300px]"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-participant"
            label="Participant"
            emptyLabel="Toți participanții"
            searchPlaceholder="Nume sau email…"
            options={participantOptions}
            value={filters.participantIds}
            onChange={(participantIds) => setFilters((f) => ({ ...f, participantIds }))}
            className="min-w-0 w-full sm:min-w-[10rem] sm:max-w-xs sm:flex-1"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-intocmit"
            label="Autor"
            emptyLabel="Toți autorii"
            searchPlaceholder="Nume întocmit…"
            options={intocmitOptions}
            value={filters.intocmitKeys}
            onChange={(intocmitKeys) => setFilters((f) => ({ ...f, intocmitKeys }))}
            className="min-w-0 w-full sm:w-[300px] sm:max-w-[300px]"
          />

          {filtersActive ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-self-start sm:mb-0.5"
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
