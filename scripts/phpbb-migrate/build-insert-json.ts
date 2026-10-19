import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import sanitizeHtml from "sanitize-html";

const ROOT = resolve(import.meta.dirname, "../..");
const PREVIEW = join(ROOT, "migration-output/phpbb-rapoarte-preview.json");
const STATE = join(ROOT, "migration-output/phpbb-import-state.json");
const OUT = join(ROOT, "migration-output/phpbb-insert-payload.json");

type Preview = {
  source: { phpbb_post_id: number };
  nume: string;
  intocmit: string;
  data_inceput: string;
  data_sfarsit: string | null;
  locul: string;
  participanti: string;
  scopul: string;
  loc_cazare: string | null;
  activitati_derulate: string;
  activitati_viitoare: string | null;
  echipament_utilizat: string | null;
  echipament_viitor: string | null;
  drive_url: string | null;
};

function sanitizeActivitatiHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "a", "hr", "ul", "ol", "li", "h2", "h3"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["http", "https", "mailto"],
  }).trim();
}

function slugForNr(nr: number) {
  return `raport-tura-${nr}`;
}

function readState(): Set<number> {
  if (!existsSync(STATE)) {
    return new Set();
  }
  const data = JSON.parse(readFileSync(STATE, "utf8")) as { imported_post_ids: number[] };
  return new Set(data.imported_post_ids ?? []);
}

const previews = JSON.parse(readFileSync(PREVIEW, "utf8")) as Preview[];
const imported = readState();
const startNr = Number(process.env.PHPBB_START_NR ?? "5");

const rows = [];
let nr = startNr;
for (const p of previews) {
  if (imported.has(p.source.phpbb_post_id)) {
    continue;
  }
  rows.push({
    phpbb_post_id: p.source.phpbb_post_id,
    nr: nr++,
    nume: p.nume,
    slug: slugForNr(nr - 1),
    intocmit: p.intocmit || "Migrare phpBB",
    data_inceput: p.data_inceput,
    data_sfarsit: p.data_sfarsit,
    locul: p.locul ?? "",
    participanti: p.participanti ?? "",
    scopul: p.scopul ?? "",
    loc_cazare: p.loc_cazare,
    activitati_derulate: sanitizeActivitatiHtml(p.activitati_derulate) || "<p></p>",
    activitati_viitoare: p.activitati_viitoare,
    echipament_utilizat: p.echipament_utilizat,
    echipament_viitor: p.echipament_viitor,
    drive_url: p.drive_url,
  });
}

writeFileSync(OUT, JSON.stringify({ startNr, rows }), "utf8");
console.log(`Rows to insert: ${rows.length} (start nr ${startNr})`);
