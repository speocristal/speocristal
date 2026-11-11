"use client";

import Link from "next/link";
import { ChevronRightIcon, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { adminMembruInactivProfilePath } from "@/lib/member/paths";
import { Input } from "@/components/admin-ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import type { MembruInactivDinRaport } from "@/lib/membri-inactivi-rapoarte";
import { normalizeParticipantKey } from "@/lib/member/picker";

function formatTuraDate(iso: string | null) {
  if (!iso) {
    return "—";
  }
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) {
    return iso;
  }
  return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`;
}

export function MembriInactiviPanel({ rows }: { rows: MembruInactivDinRaport[] }) {
  const [query, setQuery] = useState("");
  const q = normalizeParticipantKey(query);

  const filtered = useMemo(() => {
    if (!q) {
      return rows;
    }
    return rows.filter((row) => normalizeParticipantKey(row.displayName).includes(q));
  }, [rows, q]);

  return (
    <div className="space-y-4">
      <AdminBentoTile className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {rows.length} nume distincte în rapoarte, fără corespondent în lista de membri activi.
          </p>
          <div className="relative w-full sm:max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Caută nume…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </div>
      </AdminBentoTile>

      {rows.length === 0 ? (
        <AdminBentoTile className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">
            Toate numele din rapoarte sunt legate de membri activi din registru.
          </p>
        </AdminBentoTile>
      ) : filtered.length === 0 ? (
        <AdminBentoTile className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Niciun rezultat pentru căutare.</p>
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <ul className="divide-y divide-border/60 md:hidden">
            {filtered.map((row) => (
              <li key={row.key}>
                <Link
                  href={adminMembruInactivProfilePath(row.key)}
                  className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <p className="font-medium text-foreground">{row.displayName}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {row.raportCount} {row.raportCount === 1 ? "raport" : "rapoarte"}
                      {row.ultimaTura ? ` · ultima tură ${formatTuraDate(row.ultimaTura)}` : null}
                    </p>
                  </span>
                  <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume (din rapoarte)</TableHead>
                <TableHead className="px-5 whitespace-nowrap">Rapoarte</TableHead>
                <TableHead className="px-5 whitespace-nowrap">Ultima tură</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.key} className="hover:bg-muted/30">
                  <TableCell className="px-5 font-medium">
                    <Link
                      href={adminMembruInactivProfilePath(row.key)}
                      className="hover:underline"
                    >
                      {row.displayName}
                    </Link>
                  </TableCell>
                  <TableCell className="px-5 tabular-nums text-muted-foreground">
                    {row.raportCount}
                  </TableCell>
                  <TableCell className="px-5 text-muted-foreground">
                    {formatTuraDate(row.ultimaTura)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </div>
  );
}
