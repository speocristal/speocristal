import "server-only";

import type { NextRequest } from "next/server";
import { resolveSiteOrigin } from "@/lib/site-url";

/** Origin public — pe Workers/internal URL poate fi 0.0.0.0:3000 în `request.url`. */
export function resolveRequestOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");

  if (forwardedHost) {
    const host = forwardedHost.split(",")[0]?.trim();
    const proto = (forwardedProto ?? "https").split(",")[0]?.trim() ?? "https";
    if (host) {
      return `${proto}://${host}`;
    }
  }

  const host = request.headers.get("host")?.split(",")[0]?.trim();
  if (host && !host.startsWith("0.0.0.0") && !host.startsWith("127.0.0.1")) {
    const proto = request.nextUrl.protocol.replace(":", "") || "https";
    return `${proto}://${host}`;
  }

  return resolveSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
}
