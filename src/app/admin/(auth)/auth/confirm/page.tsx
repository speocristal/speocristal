import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmAuthClient } from "./ConfirmAuthClient";

export const metadata: Metadata = {
  title: "Confirmare · Admin",
  robots: { index: false, follow: false },
};

export default function AuthConfirmPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-8 text-sm">Se activează sesiunea…</p>}>
      <ConfirmAuthClient />
    </Suspense>
  );
}
