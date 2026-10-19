/** URL-uri media registru (fără duplicate, fără goluri). */
export function pesteraClubMediaUrls(values: string[] | null | undefined) {
  const urls: string[] = [];
  for (const raw of values ?? []) {
    const trimmed = raw?.trim();
    if (!trimmed || urls.includes(trimmed)) {
      continue;
    }
    urls.push(trimmed);
  }
  return urls;
}

export function pesteraClubFisaEchipareUrls(fisa: string[] | null | undefined) {
  return pesteraClubMediaUrls(fisa);
}

export function pesteraClubHartaUrls(harta: string[] | null | undefined) {
  return pesteraClubMediaUrls(harta);
}

/** PDF pe R2 (fișă, hartă, etc.). */
export function isPesteraClubMediaPdf(url: string) {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().includes(".pdf");
  }
}

/** @deprecated Folosește isPesteraClubMediaPdf */
export const isPesteraClubFisaPdf = isPesteraClubMediaPdf;
