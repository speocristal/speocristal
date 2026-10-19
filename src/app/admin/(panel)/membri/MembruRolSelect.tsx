"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { AdminRole } from "@/lib/admin/auth";
import { isPrimaryAdminEmail } from "@/lib/admin/primary-admin-email";
import type { MembruRow } from "@/lib/member/data";
import { updateMembruRol } from "./actions";
import { useMembriAction } from "./membri-shared";
import {
  membriAssignableRolOptions,
  isProtectedPanelRole,
  membruAssignableRolFromRow,
  membruRolLabel,
  type MembruAssignableRol,
} from "./membri-utils";

const selectClassName =
  "h-8 max-w-[11rem] rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

export function MembruRolSelect({
  row,
  panelRole,
  canManage,
  canAssignAdministrator = false,
  isSelf = false,
}: {
  row: MembruRow;
  panelRole: AdminRole | undefined;
  canManage: boolean;
  canAssignAdministrator?: boolean;
  isSelf?: boolean;
}) {
  const wrap = useMembriAction(updateMembruRol);
  const [actionState, action, pending] = useActionState(wrap, undefined);

  const current = membruAssignableRolFromRow(row, panelRole);
  const [rolValue, setRolValue] = useState(current);
  const lastSyncedCurrent = useRef(current);

  // Sincronizează doar când serverul trimite un `current` nou (după refresh), nu când pending trece la false.
  useEffect(() => {
    if (lastSyncedCurrent.current === current) {
      return;
    }
    lastSyncedCurrent.current = current;
    setRolValue(current);
  }, [current]);

  useEffect(() => {
    if (actionState?.success && actionState.appliedRol) {
      setRolValue(actionState.appliedRol as MembruAssignableRol);
    }
  }, [actionState?.success, actionState?.appliedRol]);

  useEffect(() => {
    if (actionState?.error) {
      setRolValue(current);
    }
  }, [actionState?.error, current]);

  const roleLocked = isSelf || isPrimaryAdminEmail(row.email);

  if (roleLocked) {
    return (
      <span className="text-sm" title={isPrimaryAdminEmail(row.email) ? "Cont principal — rol fix" : undefined}>
        {membruRolLabel(row, panelRole)}
      </span>
    );
  }

  if (!canManage) {
    return <span className="text-sm">{membruRolLabel(row, panelRole)}</span>;
  }

  if (row.status === "invited" || row.status === "rejected") {
    return (
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="email" value={row.email} />
        <span className="text-sm text-muted-foreground">{membruRolLabel(row, panelRole)}</span>
        <select
          name="rol"
          value={rolValue}
          disabled={pending}
          className={selectClassName}
          aria-label={`Schimbă rol pentru ${row.email}`}
          onChange={(event) => {
            setRolValue(event.target.value as MembruAssignableRol);
            event.currentTarget.form?.requestSubmit();
          }}
        >
          <option value="membru_club">Membru</option>
          <option value="suspendat">Suspendat</option>
        </select>
      </form>
    );
  }

  const options = membriAssignableRolOptions(canAssignAdministrator);
  const selectDisabled =
    pending || (!canAssignAdministrator && isProtectedPanelRole(panelRole));

  return (
    <form action={action}>
      <input type="hidden" name="email" value={row.email} />
      <select
        name="rol"
        value={rolValue}
        disabled={selectDisabled}
        className={selectClassName}
        aria-label={`Rol pentru ${row.email}`}
        onChange={(event) => {
          setRolValue(event.target.value as MembruAssignableRol);
          event.currentTarget.form?.requestSubmit();
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </form>
  );
}
