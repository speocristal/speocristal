"use client";

import { AlertCircleIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";

const MESSAGES: Record<string, string> = {
  auth: "Linkul de invitație sau reset parolă nu a putut fi validat (expirat sau deja folosit). Cere administratorului un link nou.",
  invite:
    "Nu am putut activa sesiunea din link. Deschide din nou linkul din email sau cere retrimiterea invitației.",
};

export function LoginAuthNotice() {
  const searchParams = useSearchParams();
  const code = searchParams.get("error");
  const message = code ? MESSAGES[code] : null;

  if (!message) {
    return null;
  }

  return (
    <p
      role="alert"
      className="mb-4 flex gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
    >
      <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}
