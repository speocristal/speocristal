"use client";

import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { MembruContactPickerOption, MembruPickerOption } from "@/lib/member/picker";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Input } from "@/components/admin-ui/input";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import type { AvizCavitate } from "@/lib/avize";
import { avizCavitateMatchesSearch, avizeListHref } from "@/lib/avize";
import { AvizeCerereEmailDialog } from "./AvizeCerereEmailDialog";
import { AvizeMobileList } from "./AvizeMobileList";
import { AvizeTableRow } from "./AvizeTableRow";

const yearSelectClassName =
  "h-9 w-full min-w-[7.5rem] rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type AvizeListPanelProps = {
  entries: AvizCavitate[];
  years: number[];
  activeAn: number;
  countsByAn: Record<number, number>;
  membriOptions: MembruPickerOption[];
  membriContactOptions: MembruContactPickerOption[];
  defaultAutor: string;
};

export function AvizeListPanel({
  entries,
  years,
  activeAn,
  countsByAn,
  membriOptions,
  membriContactOptions,
  defaultAutor,
}: AvizeListPanelProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cerereEntry, setCerereEntry] = useState<AvizCavitate | null>(null);
  const [cerereOpen, setCerereOpen] = useState(false);
  const [cerereRequestToken, setCerereRequestToken] = useState("");
  const trimmed = query.trim();

  const filtered = useMemo(
    () => entries.filter((entry) => avizCavitateMatchesSearch(entry, query)),
    [entries, query],
  );

  const openCerere = (entry: AvizCavitate) => {
    setCerereEntry(entry);
    setCerereRequestToken(crypto.randomUUID());
    setCerereOpen(true);
  };

  useEffect(() => {
    const openNewCerere = () => {
      setCerereEntry(null);
      setCerereRequestToken(crypto.randomUUID());
      setCerereOpen(true);
    };
    window.addEventListener("avize:open-cerere", openNewCerere);
    return () => window.removeEventListener("avize:open-cerere", openNewCerere);
  }, []);

  if (entries.length === 0 && years.length === 0) {
    return (
      <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
        Nu există încă un an de aviz. Adaugă un an, apoi cavitățile.
      </AdminBentoTile>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {cerereOpen ? (
        <AvizeCerereEmailDialog
          key={cerereRequestToken}
          triggerEntry={cerereEntry}
          avizEntries={entries}
          avizAn={activeAn}
          requestToken={cerereRequestToken}
          open
          onOpenChange={setCerereOpen}
          membriOptions={membriOptions}
          membriContactOptions={membriContactOptions}
          defaultAutor={defaultAutor}
        />
      ) : null}
      <AdminBentoTile className="gap-3 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-4">
          <div className="w-full sm:w-auto sm:min-w-[9rem]">
            <label htmlFor="avize-filter-an" className="text-xs font-medium text-muted-foreground">
              An aviz
            </label>
            <select
              id="avize-filter-an"
              className={`${yearSelectClassName} mt-1.5`}
              value={String(activeAn)}
              onChange={(event) => {
                router.push(avizeListHref(Number(event.target.value)));
              }}
            >
              {years.map((an) => (
                <option key={an} value={an}>
                  {an}
                  {countsByAn[an] != null ? ` (${countsByAn[an]})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 w-full flex-1 sm:max-w-md">
            <label htmlFor="avize-search" className="text-xs font-medium text-muted-foreground">
              Caută după numele peșterii
            </label>
            <div className="relative mt-1.5">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="avize-search"
                type="search"
                placeholder="Denumire cavitate…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-9 pl-9"
                autoComplete="off"
              />
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          {entries.length} {entries.length === 1 ? "cavitate" : "cavități"} în {activeAn}
          {trimmed ? (
            <>
              {" "}
              · {filtered.length} {filtered.length === 1 ? "rezultat" : "rezultate"} pentru „
              {trimmed}”
            </>
          ) : null}
        </p>
      </AdminBentoTile>

      {entries.length === 0 ? (
        <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
          Nu există încă intrări pentru {activeAn}. Adaugă prima cavitate.
        </AdminBentoTile>
      ) : filtered.length === 0 ? (
        <AdminBentoTile className="items-center py-12 text-center text-sm text-muted-foreground">
          Niciun rezultat pentru „{trimmed}”.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <AvizeMobileList entries={filtered} onCerere={openCerere} />
          <div className="hidden overflow-x-auto md:block">
            <Table className="admin-bento-table">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-10 px-4">Denumire cavitate</TableHead>
                  <TableHead className="px-4">Nr. inventar</TableHead>
                  <TableHead className="px-4 text-right">Intrări</TableHead>
                  <TableHead className="px-4 text-right">Rămase</TableHead>
                  <TableHead className="px-4 text-right">Pers.</TableHead>
                  <TableHead className="w-12 px-4 text-right">
                    <span className="sr-only">Cerere email</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((entry) => (
                  <AvizeTableRow key={entry.id} entry={entry} onCerere={openCerere} />
                ))}
              </TableBody>
            </Table>
          </div>
        </AdminBentoTile>
      )}
    </div>
  );
}