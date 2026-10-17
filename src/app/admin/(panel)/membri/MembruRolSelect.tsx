"use client";

import { useActionState } from "react";
import type { AdminRole } from "@/lib/admin/auth";
import type { MembruRow } from "@/lib/member/data";
import { updateMembruRol } from "./actions";
import { useMembriAction } from "./membri-shared";
import {
  MEMBRU_ASSIGNABLE_ROLS,
  membruAssignableRolFromRow,
  membruRolLabel,
} from "./membri-utils";

const selectClassName =
  "h-8 max-w-[13rem] rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

export function MembruRolSelect({
  row,
  panelRole,
  canManage,
}: {
  row: MembruRow;
  panelRole: AdminRole | undefined;
  canManage: boolean;
}) {
  const wrap = useMembriAction(updateMembruRol);
  const [, action, pending] = useActionState(wrap, undefined);

  if (!canManage) {
    return <span>{membruRolLabel(row, panelRole)}</span>;
  }

  if (row.status === "invited" || row.status === "rejected") {
    return (
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="email" value={row.email} />
        <span className="text-sm text-muted-foreground">{membruRolLabel(row, panelRole)}</span>
        <select
          name="rol"
          defaultValue="membru_club"
          disabled={pending}
          className={selectClassName}
          aria-label={`Schimbă rol pentru ${row.email}`}
          onChange={(event) => {
            event.currentTarget.form?.requestSubmit();
          }}
        >
          <option value="membru_club">Activează — Membru club</option>
          <option value="suspendat">Suspendat</option>
        </select>
      </form>
    );
  }

  const current = membruAssignableRolFromRow(row, panelRole);

  return (
    <form action={action}>
      <input type="hidden" name="email" value={row.email} />
      <select
        name="rol"
        defaultValue={current}
        disabled={pending}
        className={selectClassName}
        aria-label={`Rol pentru ${row.email}`}
        onChange={(event) => {
          event.currentTarget.form?.requestSubmit();
        }}
      >
        {MEMBRU_ASSIGNABLE_ROLS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </form>
  );
}
