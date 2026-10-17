"use client";

import { useActionState } from "react";
import { useAdminToast } from "@/app/admin/_components/AdminToast";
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
  type MembriActionState,
} from "./actions";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function displayName(row: MembruRow) {
  if (row.prenume && row.nume) {
    return `${row.prenume} ${row.nume}`;
  }
  return "—";
}

function isPendingInvite(status: MembruRow["status"]) {
  return status === "invited" || status === "rejected" || status === "suspended";
}

function useMembriAction(action: typeof inviteMembru) {
  const { toast } = useAdminToast();
  return async (prev: MembriActionState, fd: FormData) => {
    const result = await action(prev, fd);
    if (result?.success) {
      toast({
        title: result.success,
        description: result.inviteLink,
        variant: "success",
      });
      if (result.inviteLink && typeof navigator !== "undefined" && navigator.clipboard) {
        void navigator.clipboard.writeText(result.inviteLink);
      }
    }
    if (result?.error) toast({ title: result.error, variant: "error" });
    return result;
  };
}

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
          Invită membru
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

function RowActions({ row }: { row: MembruRow }) {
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

export function MembriPanel({ rows }: { rows: MembruRow[] }) {
  const invited = rows.filter((r) => isPendingInvite(r.status));
  const active = rows.filter((r) => r.status === "approved");

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-xl border border-border/60 bg-card/40 p-4 sm:p-6">
        <InviteForm />
        <p className="mt-3 text-sm text-muted-foreground">
          Invitația pleacă prin email Supabase Auth (fără Resend). Poți retrimite de câte ori
          vrei. Dacă emailul nu merge, primești link de copiat manual. Ștergerea cererii
          elimină și contul Auth, ca să poți invita din nou același email.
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
                    {formatDate(row.cerutLa)}
                  </TableCell>
                  <TableCell className="text-right">
                    <RowActions row={row} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">
          Membri activi ({active.length})
        </h2>
        {active.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Niciun membru activ încă.</p>
        ) : (
          <Table className="admin-bento-table mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Nume</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefon</TableHead>
                <TableHead>Activ din</TableHead>
                <TableHead className="text-right">Acțiuni</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {active.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{displayName(row)}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.telefon ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.aprobatLa ? formatDate(row.aprobatLa) : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <RowActions row={row} />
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
