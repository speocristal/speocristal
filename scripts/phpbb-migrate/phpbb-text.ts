const RO_MONTHS: Record<string, number> = {
  ianuarie: 1,
  februarie: 2,
  martie: 3,
  aprilie: 4,
  mai: 5,
  iunie: 6,
  iulie: 7,
  august: 8,
  septembrie: 9,
  octombrie: 10,
  noiembrie: 11,
  decembrie: 12,
};

export function phpbbXmlToPlain(text: string): string {
  let s = text;
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/(?:r|t)>/gi, "\n");
  s = s.replace(/<[^>]+>/g, "");
  s = s.replace(/&nbsp;/g, " ");
  s = s.replace(/&amp;/g, "&");
  s = s.replace(/&lt;/g, "<");
  s = s.replace(/&gt;/g, ">");
  s = s.replace(/&quot;/g, '"');
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

export function phpbbXmlToHtml(text: string): string {
  let s = text.trim();
  if (!s) {
    return "";
  }
  const wrapper = s.match(/^<(r|t)>([\s\S]*)<\/\1>$/i);
  if (wrapper) {
    s = wrapper[2] ?? s;
  }

  s = s.replace(/<ATTACHMENT[^>]*>[\s\S]*?<\/ATTACHMENT>/gi, "");
  s = s.replace(/<s>\[attachment=\d+\]<\/s>/gi, "");
  s = s.replace(/<e>\[\/attachment\]<\/e>/gi, "");

  s = s.replace(/<URL url="([^"]*)">[\s\S]*?<\/URL>/gi, (_m, url: string) => {
    const href = url.replace(/&amp;/g, "&");
    const safe = escapeHtml(href);
    return `<a href="${safe}" rel="noopener noreferrer">${safe}</a>`;
  });

  s = s.replace(/<I><s>\[i\]<\/s>([\s\S]*?)<e>\[\/i\]<\/e><\/I>/gi, (_m, inner: string) => {
    return `<em>${escapeHtml(phpbbXmlToPlain(inner))}</em>`;
  });
  s = s.replace(/<E>([\s\S]*?)<\/E>/gi, (_m, inner: string) => escapeHtml(inner));
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/?(?:r|t)>/gi, "");

  const plain = s
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\r\n/g, "\n")
    .trim();

  return plain
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p.trim()).replace(/\n/g, "<br />")}</p>`)
    .filter((p) => p !== "<p></p>")
    .join("");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/** Extrage data din subiect: „15 februarie 2020 - …”, „2009 - Tabăra …”. */
export function parseDateFromSubject(subject: string): { dataInceput: string; dataSfarsit: string | null } | null {
  const s = subject.trim();
  const range = s.match(
    /(\d{1,2})[\s./-]+(\d{1,2})[\s./-]+(\d{4})\s*[-–—]\s*(\d{1,2})[\s./-]+(\d{1,2})[\s./-]+(\d{4})/i,
  );
  if (range) {
    const [, d1, m1, y1, d2, m2, y2] = range;
    return {
      dataInceput: `${y1}-${pad2(Number(m1))}-${pad2(Number(d1))}`,
      dataSfarsit: `${y2}-${pad2(Number(m2))}-${pad2(Number(d2))}`,
    };
  }

  const ro = s.match(/(\d{1,2})\s+(ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie)\s+(\d{4})/i);
  if (ro) {
    const day = Number(ro[1]);
    const month = RO_MONTHS[ro[2]!.toLowerCase()]!;
    const year = Number(ro[3]);
    return { dataInceput: `${year}-${pad2(month)}-${pad2(day)}`, dataSfarsit: null };
  }

  const yearOnly = s.match(/^(\d{4})\s*[-–—]/);
  if (yearOnly) {
    return { dataInceput: `${yearOnly[1]}-01-01`, dataSfarsit: null };
  }

  return null;
}

export function unixToIsoDate(unixSec: string): string {
  const n = Number(unixSec);
  if (!Number.isFinite(n) || n <= 0) {
    return "";
  }
  const d = new Date(n * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

function extractLabeledField(plain: string, labels: string[]): string {
  for (const label of labels) {
    const re = new RegExp(`(?:^|\\n)\\s*${label}\\s*:?\\s*(.+?)(?=\\n\\s*\\w+\\s*:|$)`, "is");
    const m = plain.match(re);
    if (m?.[1]) {
      return m[1].replace(/\n+/g, " ").trim();
    }
  }
  return "";
}

export function extractStructuredFields(plain: string) {
  const participanti = extractLabeledField(plain, ["Participanți", "Participanti", "Participant"]);
  const locul = extractLabeledField(plain, ["Zona", "Zonă", "Locul", "Loc"]);
  const scopul = extractLabeledField(plain, [
    "Obiective",
    "Obiectiv",
    "Scop",
    "Scopul",
    "Obiectivele",
  ]);
  const descriere = extractLabeledField(plain, ["Descriere"]);

  let activitatiViitoare = extractLabeledField(plain, [
    "De facut pe viitor",
    "De făcut pe viitor",
    "Activități viitoare",
    "Activitati viitoare",
  ]);
  const concluzieMatch = plain.match(/Concluzie\s*:([\s\S]*?)(?=\n[A-ZĂÂÎȘȚ][^\n]*:|$)/i);
  if (concluzieMatch?.[1]) {
    activitatiViitoare = activitatiViitoare
      ? `${activitatiViitoare}\n\n${concluzieMatch[1].trim()}`
      : concluzieMatch[1].trim();
  }

  const echipamentUtilizat = extractLabeledField(plain, ["Echipament utilizat", "Echipament"]);
  const echipamentViitor = extractLabeledField(plain, ["Echipament viitor"]);
  let locCazare = extractLabeledField(plain, ["Loc cazare", "Cazare"]);
  const perioada = extractLabeledField(plain, ["Perioada", "Perioadă"]);
  if (!locCazare && perioada && perioada.length <= 80) {
    locCazare = perioada;
  }

  return {
    participanti,
    locul,
    scopul,
    descriere,
    activitatiViitoare,
    echipamentUtilizat,
    echipamentViitor,
    locCazare,
  };
}

export function extractDriveUrls(text: string): string[] {
  const urls = new Set<string>();
  const plain = phpbbXmlToPlain(text);
  const urlRe = /https?:\/\/(?:drive\.google\.com|docs\.google\.com)\/[^\s<>"']+/gi;
  for (const m of plain.matchAll(urlRe)) {
    urls.add(m[0]!.replace(/[.,;)\]]+$/, ""));
  }
  const xmlUrlRe = /url="(https?:\/\/(?:drive\.google\.com|docs\.google\.com)[^"]+)"/gi;
  for (const m of text.matchAll(xmlUrlRe)) {
    urls.add(m[1]!.replace(/&amp;/g, "&"));
  }
  if (/fotografii pe drive/i.test(plain) && urls.size === 0) {
    return [];
  }
  return [...urls];
}

export function guessIntocmit(plain: string, subject: string): string {
  const lines = plain
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (let i = lines.length - 1; i >= Math.max(0, lines.length - 4); i--) {
    const line = lines[i]!;
    if (line.length > 60) {
      continue;
    }
    if (/^(participant|participan|obiectiv|zona|descriere|concluzie)/i.test(line)) {
      continue;
    }
    if (/^[A-ZĂÂÎȘȚ][a-zăâîșț]+(\s+[A-ZĂÂÎȘȚa-zăâîșț.-]+){0,3}$/.test(line)) {
      return line.slice(0, 200);
    }
  }
  const fromSubject = subject.replace(/^Re:\s*/i, "").trim();
  return fromSubject.slice(0, 200) || "Migrare phpBB";
}

export function subjectToNume(subject: string): string {
  return subject.replace(/^Re:\s*/i, "").trim().slice(0, 200);
}

export function stripLeadingStructuredBlock(plain: string): string {
  return plain
    .replace(
      /^(?:Participanți|Participanti|Participant|Zona|Zonă|Obiective|Obiectiv|Scop|Scopul|Descriere)\s*:[^\n]*\n?/gim,
      "",
    )
    .trim();
}
