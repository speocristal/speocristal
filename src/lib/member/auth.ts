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
  MEMBER_PESTERI_CLUB_PATH,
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
  aprobatLa: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
  avatarUrl: string | null;
  descriere: string | null;
};

function mapMemberRecord(row: {
  id: string;
  user_id: string | null;
  email: string;
  status: string;
  cerut_la: string;
  aprobat_la: string | null;
  nume: string | null;
  prenume: string | null;
  telefon: string | null;
  avatar_url?: string | null;
  descriere?: string | null;
}): MemberRecord {
  return {
    id: row.id,
    userId: row.user_id,
    email: row.email,
    status: row.status as MemberStatus,
    cerutLa: row.cerut_la,
    aprobatLa: row.aprobat_la,
    nume: row.nume,
    prenume: row.prenume,
    telefon: row.telefon,
    avatarUrl: row.avatar_url?.trim() ? row.avatar_url.trim() : null,
    descriere: row.descriere?.trim() ? row.descriere.trim() : null,
  };
}

/** Rândul din registru al userului autentificat (Contul meu). */
export const getCurrentMemberProfile = cache(async (): Promise<MemberRecord | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("membri_profil_curent");

  if (!error && data?.length) {
    return mapMemberRecord(data[0]);
  }

  const session = await getAdminSession();
  if (!session) {
    return null;
  }

  return getMemberByEmail(session.email);
});

export const getMemberByEmail = cache(async (email: string): Promise<MemberRecord | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("membri")
    .select("id, user_id, email, status, cerut_la, aprobat_la, nume, prenume, telefon, avatar_url, descriere")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapMemberRecord(data);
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
