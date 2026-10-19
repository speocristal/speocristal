import { isPesteraClubFisaPdf } from "@/lib/pesteri-club-fisa";

export function pesteraClubFisaDownloadFilename(url: string, index: number) {
  try {
    const segment = new URL(url).pathname.split("/").pop();
    if (segment) {
      return decodeURIComponent(segment);
    }
  } catch {
    // ignore
  }
  const ext = isPesteraClubFisaPdf(url) ? "pdf" : "jpg";
  return `fisa-echipare-${index + 1}.${ext}`;
}

export function pesteraClubFisaDownloadHref(url: string) {
  return `/api/admin/media/download?url=${encodeURIComponent(url)}`;
}
