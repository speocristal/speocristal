import type { AdminSession } from "@/lib/admin/auth";
import type { MemberStatus } from "@/lib/member/auth";

export function adminPanelRoleLabel(isAdministrator: boolean) {
  return isAdministrator ? "Administrator" : "Editor panou";
}

export function sessionRoleLabel(session: AdminSession) {
  if (session.isAdmin) {
    return adminPanelRoleLabel(session.isAdministrator);
  }
  return "Membru club";
}

export function memberStatusLabel(status: MemberStatus) {
  switch (status) {
    case "approved":
      return "Activ";
    case "invited":
      return "Invitat";
    case "rejected":
      return "Nefinalizat";
    case "suspended":
      return "Suspendat";
    default:
      return status;
  }
}
