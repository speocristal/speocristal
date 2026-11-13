import { type NextRequest, NextResponse } from "next/server";
import { resolveRequestOrigin } from "@/lib/request-origin";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";

function resolvePostExchangePath(
  origin: string,
  type: string | null,
  next: string | null,
): URL {
  if (type === "invite" || next?.includes("cont-nou")) {
    return new URL("/admin/cont-nou", origin);
  }
  if (type === "recovery" || next?.includes("parola-noua")) {
    return new URL("/admin/parola-noua", origin);
  }
  const safeNext =
    next && next.startsWith("/admin") ? next : "/admin/auth/redirect";
  return new URL(safeNext, origin);
}

/** Schimb codul din link (reset parolă, confirmare, invitație PKCE) în sesiune. */
export async function GET(request: NextRequest) {
  const origin = resolveRequestOrigin(request);
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next");
  const type = searchParams.get("type");

  if (!code) {
    return NextResponse.redirect(`${origin}/admin/login?error=auth`);
  }

  const redirectUrl = resolvePostExchangePath(origin, type, next);
  const { supabase, getResponse } = createRouteHandlerClient(request, redirectUrl);
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/admin/login?error=invite`);
  }

  return getResponse();
}
