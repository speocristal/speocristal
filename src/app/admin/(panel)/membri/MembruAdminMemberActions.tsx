"use client";

import { useActionState } from "react";
import { Button } from "@/components/admin-ui/button";
import { isPrimaryAdminEmail } from "@/lib/admin/primary-admin-email";
import type { MembruRow } from "@/lib/member/data";
import { cn } from "@/lib/utils";
import { deleteMembruCerere, sendMembruPasswordReset } from "./actions";
import { useMembriAction } from "./membri-shared";

export function MembruAdminMemberActions({
  row,
  canManage,
  canDeleteMember,
  isSelf = false,
  className,
  layout = "row",
}: {
  row: MembruRow;
  canManage: boolean;
  canDeleteMember: boolean;
  isSelf?: boolean;
  className?: string;
  layout?: "row" | "stack";
}) {
  const wrapReset = useMembriAction(sendMembruPasswordReset);
  const wrapDelete = useMembriAction(deleteMembruCerere);

  const [, resetAction, resetPending] = useActionState(wrapReset, undefined);
  const [, deleteAction, deletePending] = useActionState(wrapDelete, undefined);

  if (!canManage) {
    return null;
  }

  const canResetPassword = row.status === "approved" || row.status === "suspended";
  const canDelete =
    canDeleteMember && row.status === "approved" && !isSelf && !isPrimaryAdminEmail(row.email);

  if (!canResetPassword && !canDelete) {
    return null;
  }

  const busy = resetPending || deletePending;

  return (
    <div
      className={cn(
        layout === "stack" ? "flex flex-col gap-2" : "flex flex-wrap items-center gap-2",
        className,
      )}
    >
      {canResetPassword ? (
        <form action={resetAction} className={layout === "stack" ? "w-full" : undefined}>
          <input type="hidden" name="email" value={row.email} />
          <Button
            type="submit"
            size="default"
            variant="outline"
            disabled={busy}
            className={layout === "stack" ? "w-full" : undefined}
          >
            Trimite link reset parolă
          </Button>
        </form>
      ) : null}
      {canDelete ? (
        <form
          action={deleteAction}
          className={layout === "stack" ? "w-full" : undefined}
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
          <Button
            type="submit"
            size="default"
            variant="outline"
            disabled={busy}
            className={layout === "stack" ? "w-full" : undefined}
          >
            Șterge membru
          </Button>
        </form>
      ) : null}
    </div>
  );
}
