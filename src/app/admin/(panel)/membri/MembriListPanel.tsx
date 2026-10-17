"use client";

import Link from "next/link";
import { useActionState } from "react";
import { UserAvatar } from "@/app/admin/_components/UserAvatar";
import { Button } from "@/components/admin-ui/button";
import { adminMembruProfilePath } from "@/lib/member/paths";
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
import { MembruRolSelect } from "./MembruRolSelect";
import { displayMembruName, statusMembruLabel } from "./membri-utils";

function MemberRowActions({
  row,
  canManage,
  canDeleteMember,
  isSelf = false,
}: {
  row: MembruRow;
  canManage: boolean;
  canDeleteMember: boolean;
  isSelf?: boolean;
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
  const canDelete = canDeleteMember && row.status === "approved" && !isSelf;

  if (!canResetPassword && !canDelete) {
    return null;
  }

  const busy = resetPending || deletePending;

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {canResetPassword ? (
        <form action={resetAction}>
          <input type="hidden" name="email" value={row.email} />
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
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
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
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
}: {
  rows: MembruRow[];
  canManage: boolean;
  /** Doar administratorii pot promova administratori. */
  canAssignAdministrator?: boolean;
  /** Contul curent — nu își poate schimba propriul rol. */
  sessionEmail?: string;
  panelRolesByEmail?: Record<string, AdminRole>;
}) {
  const sessionEmailLower = sessionEmail.toLowerCase();
  const sorted = [...rows].sort(sortMembriForList);
  const activeCount = rows.filter((r) => r.status === "approved").length;

  return (
    <section>
      <p className="text-sm text-muted-foreground">
        {activeCount} {activeCount === 1 ? "membru activ" : "membri activi"} din{" "}
        {rows.length} înregistrări.
      </p>
      {sorted.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Niciun membru în club încă.</p>
      ) : (
        <Table className="admin-bento-table mt-4">
          <TableHeader>
            <TableRow>
              <TableHead>Nume</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefon</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Rol</TableHead>
              {canManage ? (
                <TableHead className="text-right">Acțiuni</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row) => {
              const panelRole = panelRolesByEmail[row.email.toLowerCase()];
              const rowKey = `${row.id}:${row.status}:${panelRole ?? "membru"}`;
              return (
              <TableRow key={rowKey} className="group">
                <TableCell>
                  <Link
                    href={adminMembruProfilePath(row.id)}
                    className="flex items-center gap-3 font-medium text-foreground hover:underline"
                  >
                    <UserAvatar
                      email={row.email}
                      prenume={row.prenume}
                      nume={row.nume}
                      avatarUrl={row.avatarUrl}
                    />
                    {displayMembruName(row)}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link
                    href={adminMembruProfilePath(row.id)}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {row.email}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {row.telefon ?? "—"}
                </TableCell>
                <TableCell>{statusMembruLabel(row.status)}</TableCell>
                <TableCell>
                  <MembruRolSelect
                    row={row}
                    panelRole={panelRole}
                    canManage={canManage}
                    canAssignAdministrator={canAssignAdministrator}
                    isSelf={row.email.toLowerCase() === sessionEmailLower}
                  />
                </TableCell>
                {canManage ? (
                  <TableCell className="text-right">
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
      )}
    </section>
  );
}
