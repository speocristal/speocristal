"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const AUTH_CONFIRM = "/admin/auth/confirm";

/** Supabase uneori redirecționează la Site URL (/) cu #access_token — mutăm pe pagina de confirmare. */
export function SupabaseAuthHashRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === AUTH_CONFIRM || pathname.startsWith("/admin/auth/callback")) {
      return;
    }

    const hash = window.location.hash;
    if (!hash.startsWith("#")) {
      return;
    }

    const params = new URLSearchParams(hash.slice(1));
    if (!params.get("access_token")) {
      return;
    }

    const url = new URL(AUTH_CONFIRM, window.location.origin);
    const currentSearch = new URLSearchParams(window.location.search);
    currentSearch.forEach((value, key) => {
      url.searchParams.set(key, value);
    });

    const hashType = params.get("type");
    if (hashType && !url.searchParams.has("type")) {
      url.searchParams.set("type", hashType);
    }

    url.hash = hash.slice(1);
    window.location.replace(url.toString());
  }, [pathname]);

  return null;
}
