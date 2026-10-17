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
