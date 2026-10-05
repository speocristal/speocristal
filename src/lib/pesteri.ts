import type { Tables } from "@/lib/supabase/database.types";
import { NOUTATI_BUCKET, NOUTATE_SLUG_RE, slugifyTitlu, stripHtml } from "@/lib/noutati";

export type PesteraEntry = Tables<"pesteri">;

export const PESTERI_PUBLIC_PATH = "/pesteri";
export const PESTERI_ADMIN_PATH = "/admin/pesteri";

/** Imagini peșteri în bucket-ul public, sub prefix `pesteri/`. */
export const PESTERI_STORAGE_PREFIX = "pesteri";
export const PESTERI_BUCKET = NOUTATI_BUCKET;

export const PESTERI_LIMITS = {
  titlu: 200,
  slug: 80,
  rezumat: 400,
  locatie: 200,
  galerie: 30,
  videouriYoutube: 10,
} as const;

export { NOUTATE_SLUG_RE as PESTERA_SLUG_RE, slugifyTitlu };

export function pesteraPublicPath(slugOrEntry: string | Pick<PesteraEntry, "slug">) {
  const slug = typeof slugOrEntry === "string" ? slugOrEntry : slugOrEntry.slug;
  return `${PESTERI_PUBLIC_PATH}/${slug}`;
}

export function pesteraCover(entry: Pick<PesteraEntry, "imagine_coperta" | "galerie">) {
  return entry.imagine_coperta || entry.galerie[0] || null;
}

export function pesteraGalerieUrls(
  entry: Pick<PesteraEntry, "imagine_coperta" | "galerie">,
) {
  const urls: string[] = [];
  if (entry.imagine_coperta) {
    urls.push(entry.imagine_coperta);
  }
  for (const url of entry.galerie) {
    if (!urls.includes(url)) {
      urls.push(url);
    }
  }
  return urls;
}

/** Rezumat setat de admin sau începutul descrierii. */
export function pesteraExcerpt(
  entry: Pick<PesteraEntry, "rezumat" | "descriere">,
  max = 180,
) {
  const flat = (entry.rezumat?.trim() || stripHtml(entry.descriere)).replace(/\s+/g, " ").trim();
  if (flat.length <= max) {
    return flat;
  }
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
