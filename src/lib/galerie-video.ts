import { isYoutubeVideoId } from "@/lib/youtube";

export type GalerieVideoItem = {
  id: string;
  descriere: string;
};

export const GALERIE_VIDEO_DESCRIERE_MAX = 200;

/** Normalizează rândul din DB (jsonb sau legacy text[]). */
export function galerieVideoFromDb(raw: unknown): GalerieVideoItem[] {
  if (!raw) {
    return [];
  }

  if (Array.isArray(raw)) {
    const items: GalerieVideoItem[] = [];
    for (const entry of raw) {
      if (typeof entry === "string" && isYoutubeVideoId(entry)) {
        items.push({ id: entry, descriere: "" });
        continue;
      }
      if (entry && typeof entry === "object" && !Array.isArray(entry)) {
        const id = "id" in entry ? String(entry.id ?? "").trim() : "";
        const descriere =
          "descriere" in entry ? String(entry.descriere ?? "").trim() : "";
        if (isYoutubeVideoId(id)) {
          items.push({
            id,
            descriere: descriere.slice(0, GALERIE_VIDEO_DESCRIERE_MAX),
          });
        }
      }
    }
    return dedupeGalerieVideo(items);
  }

  return [];
}

function dedupeGalerieVideo(items: GalerieVideoItem[]) {
  const seen = new Set<string>();
  const out: GalerieVideoItem[] = [];
  for (const item of items) {
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function parseGalerieVideoForm(formData: FormData): GalerieVideoItem[] {
  const ids = formData.getAll("videouriYoutubeId").map((v) => String(v).trim());
  const descrieri = formData.getAll("videouriYoutubeDescriere").map((v) => String(v).trim());

  const items: GalerieVideoItem[] = [];
  for (let i = 0; i < ids.length; i += 1) {
    const id = ids[i]!;
    if (!id) {
      continue;
    }
    const descriere = (descrieri[i] ?? "").slice(0, GALERIE_VIDEO_DESCRIERE_MAX);
    items.push({ id, descriere });
  }
  return dedupeGalerieVideo(items);
}

export function validateGalerieVideoItems(
  items: GalerieVideoItem[],
  maxVideos: number,
): string | null {
  if (items.length > maxVideos) {
    return `Poți adăuga cel mult ${maxVideos} video-uri.`;
  }
  if (!items.every((item) => isYoutubeVideoId(item.id))) {
    return "Lista conține un link YouTube invalid.";
  }
  for (const item of items) {
    if (item.descriere.length > GALERIE_VIDEO_DESCRIERE_MAX) {
      return `Descrierea poate avea cel mult ${GALERIE_VIDEO_DESCRIERE_MAX} caractere.`;
    }
  }
  return null;
}

export function galerieVideoToDb(items: GalerieVideoItem[]) {
  return items.map((item) => ({
    id: item.id,
    descriere: item.descriere.trim(),
  }));
}

export function galerieVideoIds(items: GalerieVideoItem[]) {
  return items.map((item) => item.id);
}

export function galerieVideoCount(raw: unknown): number {
  return galerieVideoFromDb(raw).length;
}
