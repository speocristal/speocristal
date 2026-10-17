import type { AdminRole } from "@/lib/admin/auth";
import type { MembruRow } from "@/lib/member/data";

export function formatMembruDate(iso: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function displayMembruName(row: MembruRow) {
  if (row.prenume && row.nume) {
    return `${row.prenume} ${row.nume}`;
  }
  return "—";
}

export function isPendingInvite(status: MembruRow["status"]) {
  return status === "invited" || status === "rejected" || status === "suspended";
}

export function statusMembruLabel(status: MembruRow["status"]) {
  switch (status) {
    case "invited":
      return "Invitat";
    case "approved":
      return "Activ";
    case "rejected":
      return "Nefinalizat";
    case "suspended":
      return "Suspendat";
    default:
      return status;
  }
}

export const MEMBRU_ASSIGNABLE_ROLS = [
  { value: "membru_club", label: "Membru club" },
  { value: "editor", label: "Editor panou" },
  { value: "administrator", label: "Administrator panou" },
  { value: "suspendat", label: "Suspendat" },
] as const;

export type MembruAssignableRol = (typeof MEMBRU_ASSIGNABLE_ROLS)[number]["value"];

export function membruAssignableRolFromRow(
  row: MembruRow,
  panelRole: AdminRole | null | undefined,
): MembruAssignableRol {
  if (panelRole === "admin") {
    return "administrator";
  }
  if (panelRole === "editor") {
    return "editor";
  }
  if (row.status === "suspended") {
    return "suspendat";
  }
  return "membru_club";
}

/** Rol în club / panou — prioritate: administrator panou, apoi editor, apoi status membru. */
export function membruRolLabel(
  row: MembruRow,
  panelRole: AdminRole | null | undefined,
) {
  if (panelRole === "admin") {
    return "Administrator panou";
  }
  if (panelRole === "editor") {
    return "Editor panou";
  }
  switch (row.status) {
    case "approved":
      return "Membru club";
    case "invited":
      return "Invitat";
    case "rejected":
      return "Nefinalizat";
    case "suspended":
      return "Suspendat";
    default:
      return row.status;
  }
}
