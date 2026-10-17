import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_NO_ACCESS_PATH = "/admin/fara-acces";

/** Rol din `public.admins.role`. */
export type AdminRole = "admin" | "moderator" | "editor";

export type AdminSession = {
  userId: string;
  email: string;
  isAdmin: boolean;
  role: AdminRole;
  /** Rol `admin` — invitații membri, istoric șterse, promovare administrator/moderator. */
  isAdministrator: boolean;
  /** Conținut site + gestionare membri + ștergeri rapoarte/registru. */
  canManageSiteContent: boolean;
  /** Poate șterge rapoarte / intrări registru (moderator + administrator). */
  canDeleteClubEntries: boolean;
  /** Poate schimba roluri și acțiuni pe lista membri (moderator + administrator). */
  canManageMembri: boolean;
};

function mapAdminRole(dbRole: string | null | undefined): AdminRole {
  if (dbRole === "moderator") {
    return "moderator";
  }
  if (dbRole === "editor") {
    return "editor";
  }
  return "admin";
}

function enrichSession(
  base: Omit<
    AdminSession,
    "canManageSiteContent" | "canDeleteClubEntries" | "canManageMembri"
  >,
): AdminSession {
  const canManageSiteContent =
    base.role === "admin" || base.role === "moderator";
  return {
    ...base,
    canManageSiteContent,
    canDeleteClubEntries: canManageSiteContent,
    canManageMembri: canManageSiteContent,
  };
}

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

  const { data: admin } = await supabase
    .from("admins")
    .select("email, role")
    .eq("email", email)
    .maybeSingle();

  const role = mapAdminRole(admin?.role);
  const isAdministrator = Boolean(admin) && role === "admin";

  return enrichSession({
    userId,
    email,
    isAdmin: Boolean(admin),
    role,
    isAdministrator,
  });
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
const MEMBRI_ADMIN_PREFIX = "/admin/membri";

/** Rute din sidebar „Conținut site” — moderator + administrator. */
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
  if (pathname === MEMBRI_ADMIN_PREFIX || pathname.startsWith(`${MEMBRI_ADMIN_PREFIX}/`)) {
    return false;
  }
  if (pathname === "/admin/profil" || pathname.startsWith("/admin/profil/")) {
    return false;
  }
  return true;
}

/** Moderator sau administrator — conținut site, gestionare membri. */
export async function requireModeratorPanel(): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!session.canManageSiteContent) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}

/** Ca requireAdmin, dar doar pentru rolul `admin`. */
export async function requireAdministrator(): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!session.isAdministrator) {
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}

export async function requireCanDeleteClubEntries(): Promise<AdminSession> {
  const session = await requireAdmin();

  if (!session.canDeleteClubEntries) {
    throw new Error("Nu ai drepturi de ștergere.");
  }

  return session;
}

/** @deprecated Folosește requireModeratorPanel(). */
export async function requireSiteContentAdministrator(): Promise<AdminSession> {
  return requireModeratorPanel();
}
