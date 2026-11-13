export const AUTH_CONFIRM_PATH = "/admin/auth/confirm";

const HASH_REDIRECT_SKIP_PREFIXES = [AUTH_CONFIRM_PATH, "/admin/auth/callback"] as const;

/** Mută #access_token de pe Site URL către /admin/auth/confirm (invite / recovery). */
export function authConfirmUrlFromSupabaseHash(
  location: Pick<Location, "origin" | "pathname" | "search" | "hash">,
): string | null {
  if (HASH_REDIRECT_SKIP_PREFIXES.some((p) => location.pathname === p || location.pathname.startsWith(p))) {
    return null;
  }

  const hash = location.hash;
  if (!hash.startsWith("#")) {
    return null;
  }

  const params = new URLSearchParams(hash.slice(1));
  if (!params.get("access_token")) {
    return null;
  }

  const url = new URL(AUTH_CONFIRM_PATH, location.origin);
  const currentSearch = new URLSearchParams(location.search);
  currentSearch.forEach((value, key) => {
    url.searchParams.set(key, value);
  });

  const hashType = params.get("type");
  if (hashType && !url.searchParams.has("type")) {
    url.searchParams.set("type", hashType);
  }

  url.hash = hash.slice(1);
  return url.toString();
}
