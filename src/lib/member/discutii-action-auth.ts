import "server-only";

import { redirect } from "next/navigation";
import { ADMIN_LOGIN_PATH, ADMIN_NO_ACCESS_PATH, getAdminSession } from "@/lib/admin/auth";
import { getMemberByEmail } from "@/lib/member/auth";
import { MEMBER_SETUP_PATH } from "@/lib/member/paths";

/** Membru aprobat sau panoul club (admin/moderator). */
export async function requireDiscutiiParticipantForAction() {
  const session = await getAdminSession();
  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }

  if (session.isAdmin) {
    return session;
  }

  const member = await getMemberByEmail(session.email);
  if (!member) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }
  if (member.status === "invited") {
    redirect(MEMBER_SETUP_PATH);
  }
  if (member.status !== "approved") {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}