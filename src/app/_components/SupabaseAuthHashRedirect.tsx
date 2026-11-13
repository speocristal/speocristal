"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { authConfirmUrlFromSupabaseHash } from "@/lib/supabase/auth-hash-redirect";

/** Fallback React — scriptul din <head> rulează mai devreme. */
export function SupabaseAuthHashRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    const target = authConfirmUrlFromSupabaseHash({
      origin: window.location.origin,
      pathname,
      search: window.location.search,
      hash: window.location.hash,
    });
    if (target) {
      window.location.replace(target);
    }
  }, [pathname]);

  return null;
}
