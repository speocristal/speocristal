import type { AdminRole } from "@/lib/admin/auth";
import type { MembruRow } from "@/lib/member/data";
import { normalizeParticipantKey } from "@/lib/member/picker";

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

/** Filtrare client — nume (inclusiv ordine inversă) sau email. */
export function membriRowMatchesNameSearch(row: MembruRow, query: string) {
  const q = normalizeParticipantKey(query);
  if (!q) {
    return true;
  }

  const prenume = row.prenume?.trim() ?? "";
  const nume = row.nume?.trim() ?? "";
  const labels = [
    displayMembruName(row),
    prenume,
    nume,
    prenume && nume ? `${prenume} ${nume}` : "",
    prenume && nume ? `${nume} ${prenume}` : "",
    row.email,
  ]
    .map((value) => normalizeParticipantKey(value))
    .filter(Boolean);

  return labels.some((label) => label.includes(q));
}

export function isPendingInvite(status: MembruRow["status"]) {
  return status === "invited" || status === "rejected";
}

/** Lista principală Membri club — fără invitații / nefinalizate. */
export function isMembruInClubList(status: MembruRow["status"]) {
  return status === "approved" || status === "suspended";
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
  { value: "administrator", label: "Administrator" },
  { value: "moderator", label: "Moderator" },
  { value: "editor", label: "Editor" },
  { value: "membru_club", label: "Membru" },
  { value: "suspendat", label: "Suspendat" },
] as const;

export function membriAssignableRolOptions(canAssignAdministrator: boolean) {
  if (canAssignAdministrator) {
    return MEMBRU_ASSIGNABLE_ROLS;
  }
  return MEMBRU_ASSIGNABLE_ROLS.filter(
    (option) => option.value !== "administrator" && option.value !== "moderator",
  );
}

export type MembruAssignableRol = (typeof MEMBRU_ASSIGNABLE_ROLS)[number]["value"];

export function membruAssignableRolFromRow(
  row: MembruRow,
  panelRole: AdminRole | null | undefined,
): MembruAssignableRol {
  if (panelRole === "admin") {
    return "administrator";
  }
  if (panelRole === "moderator") {
    return "moderator";
  }
  if (panelRole === "editor") {
    return "editor";
  }
  if (row.status === "suspended") {
    return "suspendat";
  }
  return "membru_club";
}

export function membruRolLabel(
  row: MembruRow,
  panelRole: AdminRole | null | undefined,
) {
  if (panelRole === "admin") {
    return "Administrator";
  }
  if (panelRole === "moderator") {
    return "Moderator";
  }
  if (panelRole === "editor") {
    return "Editor";
  }
  switch (row.status) {
    case "approved":
      return "Membru";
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

export function isProtectedPanelRole(panelRole: AdminRole | null | undefined) {
  return panelRole === "admin" || panelRole === "moderator";
}
