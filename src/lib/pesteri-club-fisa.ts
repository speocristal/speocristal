/** URL-uri fișă de echipare (fără duplicate, fără goluri). */
export function pesteraClubFisaEchipareUrls(fisa: string[] | null | undefined) {
  const urls: string[] = [];
  for (const raw of fisa ?? []) {
    const trimmed = raw?.trim();
    if (!trimmed || urls.includes(trimmed)) {
      continue;
    }
    urls.push(trimmed);
  }
  return urls;
}

/** Fișă de echipare încărcată ca PDF (URL pe R2). */
export function isPesteraClubFisaPdf(url: string) {
  try {
    return new URL(url).pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return url.toLowerCase().includes(".pdf");
  }
}
