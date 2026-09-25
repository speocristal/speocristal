import type { Tables } from "@/lib/supabase/database.types";

export type NoutateEntry = Tables<"noutati">;

export const NOUTATI_PUBLIC_PATH = "/noutati";
export const NOUTATI_ADMIN_PATH = "/admin/noutati";

/** Bucket-ul Supabase Storage pentru imaginile din noutăți (conținut + galerie). */
export const NOUTATI_BUCKET = "noutati";

/** Etichetele disponibile. Ordinea de aici e și ordinea de afișare. */
export const NOUTATI_ETICHETE = [
  "Local",
  "Internațional",
  "Explorare",
  "Salvaspeo",
  "Științe",
] as const;

export type NoutateEticheta = (typeof NOUTATI_ETICHETE)[number];

export const NOUTATI_LIMITS = {
  titlu: 200,
  subtitlu: 300,
  rezumat: 600,
  slug: 80,
  galerie: 30,
  videouriYoutube: 10,
  pesteriLegate: 20,
} as const;

export const NOUTATE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Slug din titlu: fără diacritice, litere mici, cratime. */
export function slugifyTitlu(titlu: string) {
  return titlu
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[șş]/gi, "s")
    .replace(/[țţ]/gi, "t")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, NOUTATI_LIMITS.slug);
}

export function noutatePublicPath(slugOrEntry: string | Pick<NoutateEntry, "slug">) {
  const slug = typeof slugOrEntry === "string" ? slugOrEntry : slugOrEntry.slug;
  return `${NOUTATI_PUBLIC_PATH}/${slug}`;
}

export function noutateCover(entry: Pick<NoutateEntry, "imagine_coperta" | "galerie">) {
  return entry.imagine_coperta || entry.galerie[0] || null;
}

/** Imagini pentru galeria articolului: copertă (dacă există) + galerie, fără duplicate. */
export function noutateGalerieUrls(
  entry: Pick<NoutateEntry, "imagine_coperta" | "galerie">,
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

/** Data afișată public: cea aleasă de admin sau, în lipsă, data creării. */
export function noutateDataAfisata(entry: Pick<NoutateEntry, "data_afisata" | "created_at">) {
  return entry.data_afisata
    ? new Date(`${entry.data_afisata}T00:00:00`)
    : new Date(entry.created_at);
}

export const noutateDateFormatter = new Intl.DateTimeFormat("ro-RO", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Text simplu dintr-un fragment HTML (pentru extrase și meta description). */
export function stripHtml(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|h[1-6]|li|blockquote|div)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Rezumatul setat de admin sau, în lipsă, începutul conținutului. */
export function noutateExcerpt(entry: Pick<NoutateEntry, "rezumat" | "continut">, max = 180) {
  const flat = (entry.rezumat?.trim() || stripHtml(entry.continut)).replace(/\s+/g, " ");
  if (flat.length <= max) {
    return flat;
  }
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

