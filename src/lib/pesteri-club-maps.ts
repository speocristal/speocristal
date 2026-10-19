import type { PesteraClubEntry } from "@/lib/pesteri-club";
import { pesteraClubGoogleMapsUrl } from "@/lib/pesteri-club";

const MAPS_LINK_MAX = 500;

function isAllowedGoogleMapsHost(hostname: string) {
  const host = hostname.toLowerCase();
  return (
    host === "maps.app.goo.gl" ||
    host === "goo.gl" ||
    host.endsWith("google.com") ||
    host.endsWith("google.ro")
  );
}

/** Link Google Maps (https) — share / place / coordonate. */
export function normalizePesteraClubGoogleMapsUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.length > MAPS_LINK_MAX) {
    return null;
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") {
      return null;
    }
    if (!isAllowedGoogleMapsHost(url.hostname)) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** Extrage lat/lng din URL-uri Google Maps uzuale (nu merge pe toate linkurile scurte). */
export function parseLatLngFromGoogleMapsUrl(
  raw: string,
): { lat: number; lng: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  const atMatch = trimmed.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng };
    }
  }

  try {
    const url = new URL(trimmed);
    const q = url.searchParams.get("q") ?? url.searchParams.get("query");
    if (q) {
      const pair = q.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (pair) {
        const lat = Number(pair[1]);
        const lng = Number(pair[2]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { lat, lng };
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

export type PesteraClubLocationView = {
  lat: number | null;
  lng: number | null;
  openUrl: string | null;
  embedUrl: string | null;
};

export function pesteraClubLocationView(
  entry: Pick<PesteraClubEntry, "latitudine" | "longitudine" | "google_maps_url">,
): PesteraClubLocationView {
  const storedMaps = entry.google_maps_url?.trim() || null;
  let lat = entry.latitudine;
  let lng = entry.longitudine;

  if ((lat == null || lng == null) && storedMaps) {
    const parsed = parseLatLngFromGoogleMapsUrl(storedMaps);
    if (parsed) {
      lat = parsed.lat;
      lng = parsed.lng;
    }
  }

  const hasCoords = lat != null && lng != null;
  const openUrl =
    storedMaps ?? (hasCoords ? pesteraClubGoogleMapsUrl(lat!, lng!) : null);
  const embedUrl = hasCoords
    ? `https://www.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=15&output=embed`
    : null;

  return {
    lat: lat ?? null,
    lng: lng ?? null,
    openUrl,
    embedUrl,
  };
}

export function pesteraClubHasLocation(
  entry: Pick<PesteraClubEntry, "latitudine" | "longitudine" | "google_maps_url">,
) {
  const { openUrl, embedUrl } = pesteraClubLocationView(entry);
  return Boolean(openUrl || embedUrl);
}

export const PESTERI_CLUB_MAPS_LINK_MAX = MAPS_LINK_MAX;
