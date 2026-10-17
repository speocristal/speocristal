"use client";

import { useActionState } from "react";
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
import type { MembruRow } from "@/lib/member/data";
import {
  deleteMembruCerere,
  inviteMembru,
  resendMembruInvite,
  sendMembruPasswordReset,
} from "./actions";
import { useMembriAction } from "./membri-shared";
import { formatMembruDate, isPendingInvite } from "./membri-utils";

const mobileInlineLabelClassName = "font-medium text-muted-foreground";

function InviteForm() {
  const [state, action, pending] = useActionState(
    useMembriAction(inviteMembru),
    undefined,
  );
  void state;

  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1 space-y-2">
        <label htmlFor="invite-email" className="text-sm font-medium">
          Email membru
        </label>
        <Input
          id="invite-email"
          name="email"
          type="email"
          placeholder="email@exemplu.ro"
          required
          autoComplete="off"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Se trimite…" : "Trimite invitația"}
      </Button>
    </form>
  );
}

function InviteRowActions({
  row,
  className,
}: {
  row: MembruRow;
  className?: string;
}) {
  const wrapResend = useMembriAction(resendMembruInvite);
  const wrapReset = useMembriAction(sendMembruPasswordReset);
  const wrapDelete = useMembriAction(deleteMembruCerere);

  const [, resendAction, resendPending] = useActionState(wrapResend, undefined);
  const [, resetAction, resetPending] = useActionState(wrapReset, undefined);
  const [, deleteAction, deletePending] = useActionState(wrapDelete, undefined);

  const busy = resendPending || resetPending || deletePending;
  const pending = isPendingInvite(row.status);

  return (
    <div className={className ?? "flex flex-wrap justify-end gap-2"}>
      {pending ? (
        <form action={resendAction}>
          <input type="hidden" name="email" value={row.email} />
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
            Retrimite
          </Button>
        </form>
      ) : null}
      {row.status === "approved" ? (
        <form action={resetAction}>
          <input type="hidden" name="email" value={row.email} />
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
            Reset parolă
          </Button>
        </form>
      ) : null}
      <form
        action={deleteAction}
        onSubmit={(event) => {
          const label = pending ? "cererea de invitație" : "membrul";
          if (
            !confirm(
              `Ștergi ${label} pentru ${row.email}? Poți invita din nou acest email după ștergere.`,
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input type="hidden" name="email" value={row.email} />
        <Button type="submit" size="sm" variant="outline" disabled={busy}>
          {pending ? "Șterge cererea" : "Șterge membru"}
        </Button>
      </form>
    </div>
  );
}

export function MembriInvitePanel({ rows }: { rows: MembruRow[] }) {
  const invited = rows.filter((r) => isPendingInvite(r.status));

  return (
    <div className="flex flex-col gap-4">
      <AdminBentoTile className="gap-4 p-4 sm:p-6">
        <InviteForm />
        <p className="text-sm text-muted-foreground">
          Invitația pleacă prin email Supabase Auth (fără Resend). Panoul „Membri club” folosește
          registrul intern (tabelul membri), nu lista Authentication → Users — dacă emailul există
          doar în Auth, trimite invitația și de aici cu același adresă ca să apară pe site. Poți
          retrimite de câte ori vrei; dacă emailul nu merge, primești link de copiat. Ștergerea
          cererii elimină și contul Auth.
        </p>
      </AdminBentoTile>

      {invited.length === 0 ? (
        <AdminBentoTile className="gap-3 p-4 sm:p-6">
          <h2 className="text-lg font-semibold tracking-tight">Invitații în curs ({invited.length})</h2>
          <p className="text-sm text-muted-foreground">Nicio invitație activă.</p>
        </AdminBentoTile>
      ) : (
        <AdminBentoTile className="gap-0 overflow-hidden p-0 sm:p-0">
          <div className="border-b border-border/60 px-4 py-3.5 sm:px-5">
            <h2 className="text-lg font-semibold tracking-tight">
              Invitații în curs ({invited.length})
            </h2>
          </div>
          <ul className="divide-y divide-border/60 md:hidden">
            {invited.map((row) => (
              <li key={row.id} className="px-4 py-4 sm:px-5">
                <p className="min-w-0 break-all font-medium leading-snug text-foreground">
                  {row.email}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  <span className={mobileInlineLabelClassName}>Trimisă: </span>
                  <span className="tabular-nums text-foreground">
                    {formatMembruDate(row.cerutLa)}
                  </span>
                </p>
                <div className="mt-3.5">
                  <InviteRowActions
                    row={row}
                    className="flex flex-wrap gap-2 [&_button]:h-8"
                  />
                </div>
              </li>
            ))}
          </ul>

          <Table className="admin-bento-table hidden md:table">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="h-11 px-5">Email</TableHead>
                <TableHead className="px-5">Trimisă</TableHead>
                <TableHead className="px-5 text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invited.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/30">
                  <TableCell className="max-w-md px-5 break-all whitespace-normal">
                    {row.email}
                  </TableCell>
                  <TableCell className="px-5 tabular-nums whitespace-normal text-muted-foreground">
                    {formatMembruDate(row.cerutLa)}
                  </TableCell>
                  <TableCell className="px-5 text-right">
                    <InviteRowActions row={row} />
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
