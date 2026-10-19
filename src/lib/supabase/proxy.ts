import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  MEMBER_PASSWORD_RESET_PATH,
  MEMBER_SETUP_ALIAS_PATHS,
  MEMBER_SETUP_PATH,
} from "@/lib/member/paths";
import { getSupabaseEnv } from "./env";

const LOGIN_PATH = "/admin/login";
const AUTH_REDIRECT_PATH = "/admin/auth/redirect";
const AUTH_CALLBACK_PREFIX = "/admin/auth/callback";
const AUTH_CONFIRM_PATH = "/admin/auth/confirm";

const PUBLIC_PATHS = new Set([
  LOGIN_PATH,
  AUTH_CONFIRM_PATH,
  MEMBER_SETUP_PATH,
  MEMBER_PASSWORD_RESET_PATH,
  ...MEMBER_SETUP_ALIAS_PATHS,
]);

function isPublicAdminPath(pathname: string) {
  if (PUBLIC_PATHS.has(pathname)) {
    return true;
  }
  if (pathname.startsWith(AUTH_CALLBACK_PREFIX)) {
    return true;
  }
  return false;
}

/**
 * Reîmprospătează sesiunea Supabase (cookies) și face verificarea optimistă
 * de acces pentru /admin. Verificarea reală (user + rol) se face în layout-uri
 * și Server Actions.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          response.headers.set(name, value),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  const { pathname } = request.nextUrl;

  if (!isAuthenticated && !isPublicAdminPath(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = LOGIN_PATH;
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  if (isAuthenticated && pathname === LOGIN_PATH) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = AUTH_REDIRECT_PATH;
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
