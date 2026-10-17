import type { AdminSession } from "@/lib/admin/auth";
import type { MemberStatus } from "@/lib/member/auth";

export function adminPanelRoleLabel(role: AdminSession["role"]) {
  switch (role) {
    case "admin":
      return "Administrator";
    case "moderator":
      return "Moderator";
    case "editor":
      return "Editor";
    default:
      return "Administrator";
  }
}

export function sessionRoleLabel(session: AdminSession) {
  if (session.isAdmin) {
    return adminPanelRoleLabel(session.role);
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
