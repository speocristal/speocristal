import { isPesteraClubMediaPdf } from "@/lib/pesteri-club-fisa";

export function pesteraClubMediaDownloadFilename(
  url: string,
  index: number,
  basename: string,
) {
  try {
    const segment = new URL(url).pathname.split("/").pop();
    if (segment) {
      return decodeURIComponent(segment);
    }
  } catch {
    // ignore
  }
  const ext = isPesteraClubMediaPdf(url) ? "pdf" : "jpg";
  return `${basename}-${index + 1}.${ext}`;
}

/** @deprecated */
export function pesteraClubFisaDownloadFilename(url: string, index: number) {
  return pesteraClubMediaDownloadFilename(url, index, "fisa-echipare");
}

export function pesteraClubMediaDownloadHref(url: string) {
  return `/api/admin/media/download?url=${encodeURIComponent(url)}`;
}

/** @deprecated */
export const pesteraClubFisaDownloadHref = pesteraClubMediaDownloadHref;
