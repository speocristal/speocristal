"use client";

import { useActionState } from "react";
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

function InviteRowActions({ row }: { row: MembruRow }) {
  const wrapResend = useMembriAction(resendMembruInvite);
  const wrapReset = useMembriAction(sendMembruPasswordReset);
  const wrapDelete = useMembriAction(deleteMembruCerere);

  const [, resendAction, resendPending] = useActionState(wrapResend, undefined);
  const [, resetAction, resetPending] = useActionState(wrapReset, undefined);
  const [, deleteAction, deletePending] = useActionState(wrapDelete, undefined);

  const busy = resendPending || resetPending || deletePending;
  const pending = isPendingInvite(row.status);

  return (
    <div className="flex flex-wrap justify-end gap-2">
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
    <div className="flex flex-col gap-8">
      <section className="rounded-xl border border-border/60 bg-card/40 p-4 sm:p-6">
        <InviteForm />
        <p className="mt-3 text-sm text-muted-foreground">
          Invitația pleacă prin email Supabase Auth (fără Resend). Panoul „Membri club” folosește
          registrul intern (tabelul membri), nu lista Authentication → Users — dacă emailul există
          doar în Auth, trimite invitația și de aici cu același adresă ca să apară pe site. Poți
          retrimite de câte ori vrei; dacă emailul nu merge, primești link de copiat. Ștergerea
          cererii elimină și contul Auth.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">
          Invitații în curs ({invited.length})
        </h2>
        {invited.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Nicio invitație activă.</p>
        ) : (
          <Table className="admin-bento-table mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Trimisă</TableHead>
                <TableHead className="text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invited.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.email}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatMembruDate(row.cerutLa)}
                  </TableCell>
                  <TableCell className="text-right">
                    <InviteRowActions row={row} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
