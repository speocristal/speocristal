"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function redirectAfterAuth(type: string | null, next: string | null, router: ReturnType<typeof useRouter>) {
  if (type === "invite" || next?.includes("cont-nou")) {
    router.replace("/admin/cont-nou");
    return;
  }
  if (type === "recovery" || next?.includes("parola-noua")) {
    router.replace("/admin/parola-noua");
    return;
  }
  router.replace("/admin/auth/redirect");
}

/** Procesează ?code= sau #access_token din linkurile Supabase (invite / recovery). */
export function ConfirmAuthClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Se activează sesiunea…");

  useEffect(() => {
    const supabase = createClient();
    const type = searchParams.get("type");
    const next = searchParams.get("next");
    const code = searchParams.get("code");

    if (code) {
      void supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) {
          setMessage("Nu am putut valida linkul.");
          router.replace("/admin/login?error=auth");
          return;
        }
        redirectAfterAuth(type, next, router);
      });
      return;
    }

    const hash = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : window.location.hash;
    const params = new URLSearchParams(hash);
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");
    const hashType = params.get("type") ?? type;

    if (!accessToken || !refreshToken) {
      setMessage("Link invalid sau expirat.");
      router.replace("/admin/login?error=auth");
      return;
    }

    void supabase.auth
      .setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        window.history.replaceState(null, "", window.location.pathname);

        if (error) {
          setMessage("Nu am putut valida linkul.");
          router.replace("/admin/login?error=auth");
          return;
        }

        redirectAfterAuth(hashType, next, router);
      });
  }, [router, searchParams]);

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <p className="text-muted-foreground text-sm">{message}</p>
    </main>
  );
}
