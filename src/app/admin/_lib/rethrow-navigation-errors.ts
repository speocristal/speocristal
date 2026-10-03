"use client";

import { unstable_rethrow } from "next/navigation";

/** Lasă redirect/notFound să treacă; apelează înainte de toast-uri la server actions. */
export function rethrowNavigationErrors(error: unknown): void {
  unstable_rethrow(error);
}
