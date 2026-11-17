"use client";

import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import { TelefonLink } from "@/app/admin/_components/TelefonLink";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Input } from "@/components/admin-ui/input";
import type { MembruDirectorRow } from "@/lib/member/data";
import { memberMembruProfilePath } from "@/lib/member/paths";
import { membriNameFieldsMatchSearch } from "@/lib/member/picker";

function displayName(row: MembruDirectorRow) {
  if (row.prenume?.trim() && row.nume?.trim()) {
    return `${row.prenume.trim()} ${row.nume.trim()}`;
  }
  return "—";
}

function stareLabel(activ: boolean) {
  return activ ? "Activ" : "Inactiv";
}

function sortMembriDirectorRows(a: MembruDirectorRow, b: MembruDirectorRow) {
  const nameA = displayName(a);
  const nameB = displayName(b);
  if (nameA === "—" && nameB !== "—") return 1;
  if (nameA !== "—" && nameB === "—") return -1;
  return nameA.localeCompare(nameB, "ro");
}

export function MembriDirectoryPanel({ rows }: { rows: MembruDirectorRow[] }) {
  const [nameSearch, setNameSearch] = useState("");
  const sorted = useMemo(() => [...rows].sort(sortMembriDirectorRows), [rows]);
  const filtered = useMemo(
    () => sorted.filter((row) => membriNameFieldsMatchSearch(row, nameSearch)),
    [sorted, nameSearch],
  );
  const activeCount = rows.filter((r) => r.activ).length;
  const inactiveCount = rows.length - activeCount;
  const searchActive = nameSearch.trim().length > 0;

  if (rows.length === 0) {
    return (
      <AdminBentoTile className="py-12 text-center text-sm text-muted-foreground">
        Niciun membru în registru.
      </AdminBentoTile>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <AdminBentoTile className="gap-4 p-4 sm:p-6">
        <p className="text-sm text-muted-foreground">
          {activeCount} {activeCount === 1 ? "activ" : "activi"}
          {inactiveCount > 0
            ? ` · ${inactiveCount} ${inactiveCount === 1 ? "inactiv" : "inactivi"}`
            : ""}
          {searchActive ? (
            <>
              {" "}
              · {filtered.length}{" "}
              {filtered.length === 1 ? "rezultat" : "rezultate"} pentru „{nameSearch.trim()}”
            </>
          ) : null}
        </p>
        <div className="max-w-md">
          <label
            htmlFor="membri-director-search-name"
            className="text-xs font-medium text-muted-foreground"
          >
            Caută după nume
          </label>
          <div className="relative mt-1.5">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="membri-director-search-name"
              type="search"
              placeholder="Nume sau email…"
              value={nameSearch}
              onChange={(event) => setNameSearch(event.target.value)}
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </div>
      </AdminBentoTile>

      {filtered.length === 0 ? (
        <AdminBentoTile className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Niciun membru nu corespunde căutării.</p>
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <ul className="divide-y divide-border/60 md:hidden">
            {filtered.map((row) => (
              <li key={row.id}>
                <div className="px-4 py-4 sm:px-5">
                  <Link
                    href={memberMembruProfilePath(row.id)}
                    className="flex min-w-0 items-start gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <UserAvatar
                      email={row.email}
                      prenume={row.prenume}
                      nume={row.nume}
                      avatarUrl={row.avatarUrl}
                      className="size-11 text-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug text-foreground underline-offset-4 hover:underline">
                        {displayName(row)}
                      </p>
                      <p className="text-sm text-muted-foreground">{stareLabel(row.activ)}</p>
                    </div>
                  </Link>
                  <p className="mt-1 pl-14 text-sm">
                    <TelefonLink telefon={row.telefon} className="text-muted-foreground" />
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="px-5">Telefon</TableHead>
                <TableHead className="px-5">Stare</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow
                  key={row.id}
                  className={row.activ ? undefined : "opacity-70"}
                >
                  <TableCell className="px-5">
                    <Link
                      href={memberMembruProfilePath(row.id)}
                      className="group flex items-center gap-3 font-medium text-foreground"
                    >
                      <UserAvatar
                        email={row.email}
                        prenume={row.prenume}
                        nume={row.nume}
                        avatarUrl={row.avatarUrl}
                      />
                      <span className="group-hover:underline">{displayName(row)}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="px-5">
                    <TelefonLink telefon={row.telefon} className="text-muted-foreground" />
                  </TableCell>
                  <TableCell className="px-5">{stareLabel(row.activ)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </div>
  );
}