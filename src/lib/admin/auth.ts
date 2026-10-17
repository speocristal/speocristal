import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_NO_ACCESS_PATH = "/admin/fara-acces";

export type AdminRole = "admin" | "editor";

export type AdminSession = {
  userId: string;
  email: string;
  isAdmin: boolean;
  role: AdminRole;
  /** Rol `admin` — acces la istoric șterse și acțiuni sensibile. */
  isAdministrator: boolean;
};

/**
 * Sesiunea curentă, verificată criptografic (JWT) și îmbogățită cu rolul de
 * admin din tabelul `admins`. Memoizată per request.
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  const userId = data.claims.sub;
  const email =
    typeof data.claims.email === "string"
      ? data.claims.email.toLowerCase()
      : null;

  if (!userId || !email) {
    return null;
  }

  // Rol din public.admins.role (Table Editor Supabase).
  const { data: admin } = await supabase
    .from("admins")
    .select("email, role")
    .eq("email", email)
    .maybeSingle();

  const dbRole = admin?.role;
  const role: AdminRole = dbRole === "editor" ? "editor" : "admin";
  /** Istoric șterse / restore / purge: doar când admins.role = 'admin'. */
  const isAdministrator = dbRole === "admin";

  return {
    userId,
    email,
    isAdmin: Boolean(admin),
    role,
    isAdministrator,
  };
});

/**
 * Garantează că userul curent este admin. Folosește-o în fiecare pagină din
 * /admin și în fiecare Server Action care modifică date.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();

  if (!session) {
    redirect(ADMIN_LOGIN_PATH);
  }

  if (!session.isAdmin) {
    const { getMemberByEmail, MEMBER_HOME_PATH } = await import("@/lib/member/auth");
    const member = await getMemberByEmail(session.email);
    if (member?.status === "approved") {
      redirect(MEMBER_HOME_PATH);
    }
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}

const RAPOARTE_ADMIN_PREFIX = "/admin/rapoarte";
const PESTERI_CLUB_ADMIN_PREFIX = "/admin/pesteri-club";

/** Rute din sidebar „Conținut site” — doar admins.role = admin. */
export function isSiteContentAdminPath(pathname: string) {
  if (pathname === "/admin" || pathname === "/admin/") {
    return false;
  }
  if (pathname === RAPOARTE_ADMIN_PREFIX || pathname.startsWith(`${RAPOARTE_ADMIN_PREFIX}/`)) {
    return false;
  }
  if (
    pathname === PESTERI_CLUB_ADMIN_PREFIX ||
    pathname.startsWith(`${PESTERI_CLUB_ADMIN_PREFIX}/`)
  ) {
    return false;
  }
  return true;
}

/** Ca requireAdmin, dar doar pentru rolul `admin` (nu editor). */
export async function requireAdministrator(): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!session.isAdministrator) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}

/** Blochează editorii pe secțiunea Conținut site; îi duce la rapoarte. */
export async function requireSiteContentAdministrator(): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!session.isAdministrator) {
    redirect(RAPOARTE_ADMIN_PREFIX);
  }

  return session;
}
