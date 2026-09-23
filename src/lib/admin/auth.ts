import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_NO_ACCESS_PATH = "/admin/fara-acces";

export type AdminSession = {
  userId: string;
  email: string;
  isAdmin: boolean;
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

  // RLS: un user își vede doar propriul rând → dacă există, e admin.
  const { data: admin } = await supabase
    .from("admins")
    .select("email")
    .eq("email", email)
    .maybeSingle();

  return { userId, email, isAdmin: Boolean(admin) };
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
    redirect(ADMIN_NO_ACCESS_PATH);
  }

  return session;
}
