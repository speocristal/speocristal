import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Schimb codul din link (reset parolă, confirmare) în sesiune. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/admin/auth/redirect";
  const type = searchParams.get("type");

  if (!code) {
    return NextResponse.redirect(`${origin}/admin/login?error=auth`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/admin/login?error=auth`);
  }

  if (type === "invite" || next.includes("cont-nou")) {
    return NextResponse.redirect(`${origin}/admin/cont-nou`);
  }

  if (type === "recovery" || next.includes("parola-noua")) {
    return NextResponse.redirect(`${origin}/admin/parola-noua`);
  }

  const safeNext = next.startsWith("/admin") ? next : "/admin/auth/redirect";
  return NextResponse.redirect(`${origin}${safeNext}`);
}
