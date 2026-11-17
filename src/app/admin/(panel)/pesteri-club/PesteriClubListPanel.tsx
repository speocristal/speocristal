"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLinkIcon, PencilIcon, SearchIcon } from "lucide-react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import {
  PESTERI_CLUB_ADMIN_PATH,
  pesteraClubEntryMatchesSearch,
  pesteraClubListTitle,
  type PesteraClubEntry,
} from "@/lib/pesteri-club";
import { DeletePesteraClubButton } from "./DeletePesteraClubButton";

export function PesteriClubListPanel({
  entries,
  canDelete,
  basePath = PESTERI_CLUB_ADMIN_PATH,
  readOnly = false,
}: {
  entries: PesteraClubEntry[];
  canDelete: boolean;
  basePath?: string;
  readOnly?: boolean;
}) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();
  const filtered = useMemo(
    () => entries.filter((entry) => pesteraClubEntryMatchesSearch(entry, query)),
    [entries, query],
  );

  if (entries.length === 0) {
    return (
      <AdminBentoTile className="items-center py-16 text-center text-sm text-muted-foreground">
        {readOnly
          ? "Registrul nu conține încă peșteri."
          : "Registrul este gol. Adaugă prima peșteră."}
      </AdminBentoTile>
    );
  }

  return (
    <div className="space-y-4">
      <AdminBentoTile className="relative z-10 gap-3 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-4">
          <div className="min-w-0 w-full sm:w-[300px] sm:max-w-[300px]">
            <label htmlFor="pesteri-club-search" className="text-xs font-medium text-muted-foreground">
              Caută
            </label>
            <div className="relative mt-1.5">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="pesteri-club-search"
                type="search"
                placeholder="Nume peșteră…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>
          {trimmed ? (
            <p className="pb-0.5 text-sm text-muted-foreground sm:ml-auto">
              {filtered.length} din {entries.length}{" "}
              {entries.length === 1 ? "intrare" : "intrări"}
            </p>
          ) : null}
        </div>
      </AdminBentoTile>

      {filtered.length === 0 ? (
        <AdminBentoTile className="items-center py-12 text-center text-sm text-muted-foreground">
          Niciun rezultat pentru „{trimmed}”.
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <Table className="admin-bento-table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                {readOnly ? null : (
                  <TableHead className="w-28 px-5 text-right">
                    <span className="sr-only">Acțiuni</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entry) => {
                const title = pesteraClubListTitle(entry);
                return (
                  <TableRow key={entry.id} className="hover:bg-muted/30">
                    <TableCell className="max-w-xl px-5 whitespace-normal">
                      <Link
                        href={`${basePath}/${entry.id}`}
                        className="font-medium hover:underline"
                        title="Detalii și rapoarte"
                      >
                        {title}
                      </Link>
                    </TableCell>
                    {readOnly ? null : (
                      <TableCell className="px-5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Deschide ${title}`}
                            nativeButton={false}
                            render={<Link href={`${basePath}/${entry.id}`} />}
                          >
                            <ExternalLinkIcon />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Editează ${title}`}
                            nativeButton={false}
                            render={<Link href={`${basePath}/${entry.id}/edit`} />}
                          >
                            <PencilIcon />
                          </Button>
                          {canDelete ? (
                            <DeletePesteraClubButton id={entry.id} label={title} />
                          ) : null}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </div>
  );
}
