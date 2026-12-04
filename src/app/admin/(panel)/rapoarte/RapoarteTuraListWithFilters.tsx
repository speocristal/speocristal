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
  defaultRapoarteTuraListFilters,
  filterRapoarteTuraEntries,
  pesteriByRaportFromRecord,
  rapoarteTuraListFiltersActive,
  type RapoarteTuraListFilters,
} from "@/lib/rapoarte-tura-list-filters";
import { RapoarteListFilterMultiSelect } from "./RapoarteListFilterMultiSelect";
import { RapoarteTuraListPanel } from "./RapoarteTuraListPanel";

const MONTH_OPTIONS = [
  { id: "01", label: "Ianuarie" },
  { id: "02", label: "Februarie" },
  { id: "03", label: "Martie" },
  { id: "04", label: "Aprilie" },
  { id: "05", label: "Mai" },
  { id: "06", label: "Iunie" },
  { id: "07", label: "Iulie" },
  { id: "08", label: "August" },
  { id: "09", label: "Septembrie" },
  { id: "10", label: "Octombrie" },
  { id: "11", label: "Noiembrie" },
  { id: "12", label: "Decembrie" },
];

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
  const [filters, setFilters] = useState<RapoarteTuraListFilters>(() =>
    defaultRapoarteTuraListFilters(),
  );

  const pesteriByRaport = useMemo(
    () => pesteriByRaportFromRecord(pesteriByRaportRecord),
    [pesteriByRaportRecord],
  );

  const years = useMemo(() => collectRaportTuraFilterYears(entries), [entries]);
  const yearOptions = useMemo(() => {
    const ids = new Set(years.map(String));
    ids.add(String(new Date().getFullYear()));
    return [...ids]
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({ id: year, label: year }));
  }, [years]);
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
      <AdminBentoTile className="rapoarte-filters relative z-20 gap-4 overflow-visible p-4 sm:p-5">
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-year"
            label="An"
            emptyLabel="Toți anii"
            allOptionLabel="Toți anii"
            options={yearOptions}
            value={filters.years}
            onChange={(yearsSelected) => setFilters((f) => ({ ...f, years: yearsSelected }))}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-month"
            label="Lună"
            emptyLabel="Toate lunile"
            allOptionLabel="Toate lunile"
            options={MONTH_OPTIONS}
            value={filters.months}
            onChange={(months) => setFilters((f) => ({ ...f, months }))}
            searchable={false}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-pestera"
            label="Peșteră"
            emptyLabel="Toate peșterile"
            searchPlaceholder="Nume peșteră…"
            options={pesteraOptions}
            value={filters.pesteraIds}
            onChange={(pesteraIds) => setFilters((f) => ({ ...f, pesteraIds }))}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-participant"
            label="Participant"
            emptyLabel="Toți participanții"
            searchPlaceholder="Nume sau email…"
            options={participantOptions}
            value={filters.participantIds}
            onChange={(participantIds) => setFilters((f) => ({ ...f, participantIds }))}
            className="min-w-0 w-full"
          />

          <RapoarteListFilterMultiSelect
            id="rapoarte-filter-intocmit"
            label="Autor"
            emptyLabel="Toți autorii"
            searchPlaceholder="Nume întocmit…"
            options={intocmitOptions}
            value={filters.intocmitKeys}
            onChange={(intocmitKeys) => setFilters((f) => ({ ...f, intocmitKeys }))}
            className="min-w-0 w-full"
          />

        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          <p className="text-xs text-muted-foreground" aria-live="polite" aria-atomic="true">
            <span className="font-semibold tabular-nums text-foreground">{filteredEntries.length}</span>
            {" din "}{entries.length}{" "}
            {entries.length === 1 ? "raport" : "rapoarte"}
          </p>
          {filtersActive ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFilters(defaultRapoarteTuraListFilters())}
            >
              Resetează filtre
            </Button>
          ) : null}
        </div>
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
