"use client";

import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { useActionState, useMemo, useState } from "react";
import { AdminBentoTile } from "@/app/admin/_components/AdminBentoTile";
import { TelefonLink } from "@/app/admin/_components/TelefonLink";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { Button } from "@/components/admin-ui/button";
import { Input } from "@/components/admin-ui/input";
import { adminMembruProfilePath } from "@/lib/member/paths";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/admin-ui/table";
import type { MembruRow } from "@/lib/member/data";
import {
  deleteMembruCerere,
  sendMembruPasswordReset,
} from "./actions";
import { useMembriAction } from "./membri-shared";
import type { AdminRole } from "@/lib/admin/auth";
import { isPrimaryAdminEmail } from "@/lib/admin/primary-admin-email";
import { MembruRolSelect } from "./MembruRolSelect";
import {
  displayMembruName,
  membriRowMatchesNameSearch,
  statusMembruLabel,
} from "./membri-utils";

function MemberRowActions({
  row,
  canManage,
  canDeleteMember,
  isSelf = false,
  className,
}: {
  row: MembruRow;
  canManage: boolean;
  canDeleteMember: boolean;
  isSelf?: boolean;
  className?: string;
}) {
  const wrapReset = useMembriAction(sendMembruPasswordReset);
  const wrapDelete = useMembriAction(deleteMembruCerere);

  const [, resetAction, resetPending] = useActionState(wrapReset, undefined);
  const [, deleteAction, deletePending] = useActionState(wrapDelete, undefined);

  if (!canManage) {
    return null;
  }

  const canResetPassword =
    row.status === "approved" || row.status === "suspended";
  const canDelete =
    canDeleteMember && row.status === "approved" && !isSelf && !isPrimaryAdminEmail(row.email);

  if (!canResetPassword && !canDelete) {
    return null;
  }

  const busy = resetPending || deletePending;

  return (
    <div className={cn("flex h-8 flex-wrap items-center justify-end gap-2", className)}>
      {canResetPassword ? (
        <form action={resetAction}>
          <input type="hidden" name="email" value={row.email} />
          <Button type="submit" size="default" variant="outline" disabled={busy}>
            Reset parolă
          </Button>
        </form>
      ) : null}
      {canDelete ? (
        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (
              !confirm(
                `Ștergi membrul ${row.email}? Poți invita din nou acest email după ștergere.`,
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="email" value={row.email} />
          <Button type="submit" size="default" variant="outline" disabled={busy}>
            Șterge membru
          </Button>
        </form>
      ) : null}
    </div>
  );
}

function sortMembriForList(a: MembruRow, b: MembruRow) {
  if (a.status === "approved" && b.status !== "approved") return -1;
  if (a.status !== "approved" && b.status === "approved") return 1;
  const nameA = displayMembruName(a);
  const nameB = displayMembruName(b);
  if (nameA !== "—" && nameB === "—") return -1;
  if (nameA === "—" && nameB !== "—") return 1;
  return a.email.localeCompare(b.email, "ro");
}

export function MembriListPanel({
  rows,
  canManage,
  canAssignAdministrator = false,
  sessionEmail = "",
  panelRolesByEmail = {},
  tureYear,
  tureCurrentYearByMemberId = {},
}: {
  rows: MembruRow[];
  canManage: boolean;
  /** Doar administratorii pot promova administratori. */
  canAssignAdministrator?: boolean;
  /** Contul curent — nu își poate schimba propriul rol. */
  sessionEmail?: string;
  panelRolesByEmail?: Record<string, AdminRole>;
  /** An pentru coloana „Ture …”. */
  tureYear?: number;
  tureCurrentYearByMemberId?: Record<string, number>;
}) {
  const sessionEmailLower = sessionEmail.toLowerCase();
  const [nameSearch, setNameSearch] = useState("");
  const sorted = useMemo(() => [...rows].sort(sortMembriForList), [rows]);
  const filtered = useMemo(
    () => sorted.filter((row) => membriRowMatchesNameSearch(row, nameSearch)),
    [sorted, nameSearch],
  );
  const activeCount = rows.filter((r) => r.status === "approved").length;
  const searchActive = nameSearch.trim().length > 0;

  return (
    <section className="flex flex-col gap-4">
      <AdminBentoTile className="gap-4 p-4 sm:p-6">
        <p className="text-sm text-muted-foreground">
          {activeCount} {activeCount === 1 ? "membru activ" : "membri activi"} din{" "}
          {rows.length} înregistrări.
          {searchActive ? (
            <>
              {" "}
              · {filtered.length}{" "}
              {filtered.length === 1 ? "rezultat" : "rezultate"} pentru „{nameSearch.trim()}”
            </>
          ) : null}
        </p>
        {sorted.length > 0 ? (
          <div className="max-w-md">
            <label
              htmlFor="membri-search-name"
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
                id="membri-search-name"
                type="search"
                placeholder="Nume sau email…"
                value={nameSearch}
                onChange={(event) => setNameSearch(event.target.value)}
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>
        ) : null}
      </AdminBentoTile>

      {sorted.length === 0 ? (
        <AdminBentoTile className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Niciun membru în club încă.</p>
        </AdminBentoTile>
      ) : filtered.length === 0 ? (
        <AdminBentoTile className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">
            Niciun membru nu corespunde căutării.
          </p>
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <ul className="divide-y divide-border/60 md:hidden">
            {filtered.map((row) => {
              const panelRole = panelRolesByEmail[row.email.toLowerCase()];
              const rowKey = `${row.id}:${row.status}:${panelRole ?? "membru"}`;
              const isSelf = row.email.toLowerCase() === sessionEmailLower;

              return (
                <li key={rowKey} className="px-4 py-4 sm:px-5">
                  <div className="flex min-w-0 items-start gap-3">
                    <Link href={adminMembruProfilePath(row.id)} className="shrink-0">
                      <UserAvatar
                        email={row.email}
                        prenume={row.prenume}
                        nume={row.nume}
                        avatarUrl={row.avatarUrl}
                        className="size-11 text-sm"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={adminMembruProfilePath(row.id)}
                        className="font-medium leading-snug text-foreground hover:underline"
                      >
                        {displayMembruName(row)}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {statusMembruLabel(row.status)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3.5 space-y-3 text-sm">
                    <p>
                      <TelefonLink telefon={row.telefon} className="text-muted-foreground" />
                    </p>
                    <div className="flex h-8 items-center justify-between gap-2">
                      <div className="flex h-8 min-w-0 flex-1 items-center [&_form]:flex [&_form]:h-8 [&_form]:items-center [&_select]:h-8 [&_span]:inline-flex [&_span]:h-8 [&_span]:items-center [&_span]:text-sm">
                        <MembruRolSelect
                          row={row}
                          panelRole={panelRole}
                          canManage={canManage && !isPrimaryAdminEmail(row.email)}
                          canAssignAdministrator={canAssignAdministrator}
                          isSelf={isSelf}
                        />
                      </div>
                      {canManage ? (
                        <MemberRowActions
                          row={row}
                          canManage={canManage}
                          canDeleteMember={canAssignAdministrator}
                          isSelf={isSelf}
                          className="shrink-0"
                        />
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Nume</TableHead>
                <TableHead className="px-5">Telefon</TableHead>
                {tureYear != null ? (
                  <TableHead className="whitespace-nowrap px-5">Ture {tureYear}</TableHead>
                ) : null}
                <TableHead className="px-5">Status</TableHead>
                <TableHead className="px-5">Rol</TableHead>
                {canManage ? (
                  <TableHead className="px-5 text-right">Acțiuni</TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => {
                const panelRole = panelRolesByEmail[row.email.toLowerCase()];
                const rowKey = `${row.id}:${row.status}:${panelRole ?? "membru"}`;
                return (
                  <TableRow key={rowKey}>
                    <TableCell className="px-5">
                      <Link
                        href={adminMembruProfilePath(row.id)}
                        className="group flex items-center gap-3 font-medium text-foreground"
                      >
                        <UserAvatar
                          email={row.email}
                          prenume={row.prenume}
                          nume={row.nume}
                          avatarUrl={row.avatarUrl}
                        />
                        <span className="group-hover:underline">{displayMembruName(row)}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="px-5">
                      <TelefonLink telefon={row.telefon} className="text-muted-foreground" />
                    </TableCell>
                    {tureYear != null ? (
                      <TableCell className="px-5 tabular-nums text-muted-foreground">
                        {tureCurrentYearByMemberId[row.id] ?? 0}
                      </TableCell>
                    ) : null}
                    <TableCell className="px-5">{statusMembruLabel(row.status)}</TableCell>
                    <TableCell className="px-5">
                      <MembruRolSelect
                        row={row}
                        panelRole={panelRole}
                        canManage={canManage && !isPrimaryAdminEmail(row.email)}
                        canAssignAdministrator={canAssignAdministrator}
                        isSelf={row.email.toLowerCase() === sessionEmailLower}
                      />
                    </TableCell>
                    {canManage ? (
                      <TableCell className="px-5 text-right">
                        <MemberRowActions
                          row={row}
                          canManage={canManage}
                          canDeleteMember={canAssignAdministrator}
                          isSelf={row.email.toLowerCase() === sessionEmailLower}
                        />
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </AdminBentoTile>
      )}
    </section>
  );
}
