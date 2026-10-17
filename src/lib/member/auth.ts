import { cache } from "react";
import { redirect } from "next/navigation";
import {
  ADMIN_LOGIN_PATH,
  ADMIN_NO_ACCESS_PATH,
  getAdminSession,
} from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import {
  MEMBER_HOME_PATH,
  MEMBER_SETUP_PATH,
} from "./paths";

export {
  MEMBER_DIRECTORY_PATH,
  MEMBER_HOME_PATH,
  MEMBER_RAPOARTE_PATH,
  MEMBER_SETUP_PATH,
} from "./paths";

export type MemberStatus = "invited" | "approved" | "rejected" | "suspended";

export type MemberRecord = {
  id: string;
  userId: string | null;
  email: string;
  status: MemberStatus;
  cerutLa: string;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
};

export const getMemberByEmail = cache(async (email: string): Promise<MemberRecord | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("membri")
    .select("id, user_id, email, status, cerut_la, nume, prenume, telefon")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    email: data.email,
    status: data.status as MemberStatus,
    cerutLa: data.cerut_la,
    nume: data.nume,
    prenume: data.prenume,
    telefon: data.telefon,
  };
});

/** Unde trimitem userul după login / acces la rute auth. */
export async function resolvePostAuthPath(): Promise<string> {
  const session = await getAdminSession();

  if (!session) {
    return ADMIN_LOGIN_PATH;
  }

  if (session.isAdmin) {
    return "/admin";
  }

  const member = await getMemberByEmail(session.email);

  if (!member) {
    return ADMIN_NO_ACCESS_PATH;
  }

  switch (member.status) {
    case "approved":
      return MEMBER_HOME_PATH;
    case "invited":
      return MEMBER_SETUP_PATH;
    case "rejected":
    case "suspended":
      return ADMIN_NO_ACCESS_PATH;
    default:
      return ADMIN_NO_ACCESS_PATH;
  }
}

export async function requireAuthenticatedUser() {
  const session = await getAdminSession();
  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }
  return session;
}

/** Pagina de activare cont (parolă + profil). */
export async function requireInvitedMember() {
  const session = await requireAuthenticatedUser();

  if (session.isAdmin) {
    redirect("/admin");
  }

  const member = await getMemberByEmail(session.email);

  if (!member) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  if (member.status === "approved") {
    redirect(MEMBER_HOME_PATH);
  }

  if (member.status !== "invited") {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return { session, member };
}

/** Dashboard membru — cont activat. */
export async function requireApprovedMember() {
  const session = await requireAuthenticatedUser();

  if (session.isAdmin) {
    redirect("/admin");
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

  return { session, member };
}
