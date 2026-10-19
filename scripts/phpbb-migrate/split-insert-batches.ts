import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const PAYLOAD = join(ROOT, "migration-output/phpbb-insert-payload.json");
const BATCH_DIR = join(ROOT, "migration-output/phpbb-insert-batches");
const BATCH_SIZE = 6;

type Row = Record<string, unknown>;

const { rows } = JSON.parse(readFileSync(PAYLOAD, "utf8")) as { rows: Row[] };

mkdirSync(BATCH_DIR, { recursive: true });

const columns = [
  "nr",
  "nume",
  "slug",
  "intocmit",
  "data_inceput",
  "data_sfarsit",
  "locul",
  "participanti",
  "scopul",
  "loc_cazare",
  "activitati_derulate",
  "activitati_viitoare",
  "echipament_utilizat",
  "echipament_viitor",
  "drive_url",
  "phpbb_post_id",
];

function dollarTag(content: string) {
  let tag = "j";
  while (content.includes(`$${tag}$`)) {
    tag += "x";
  }
  return tag;
}

function sqlForBatch(batch: Row[], index: number) {
  const json = JSON.stringify(batch.map(({ phpbb_post_id: _id, ...rest }) => rest));
  const tag = dollarTag(json);
  return `-- batch ${index}
INSERT INTO public.rapoarte_tura (
  nr, nume, slug, intocmit, data_inceput, data_sfarsit, locul, participanti, scopul,
  loc_cazare, activitati_derulate, activitati_viitoare, echipament_utilizat, echipament_viitor,
  galerie, galerie_sedinta, drive_url
)
SELECT
  nr,
  nume,
  slug,
  intocmit,
  data_inceput::date,
  NULLIF(data_sfarsit, '')::date,
  locul,
  participanti,
  scopul,
  loc_cazare,
  activitati_derulate,
  activitati_viitoare,
  echipament_utilizat,
  echipament_viitor,
  '{}'::text[],
  '{}'::text[],
  NULLIF(drive_url, '')
FROM jsonb_to_recordset($${tag}$${json}$${tag}$::jsonb) AS x(
  nr int,
  nume text,
  slug text,
  intocmit text,
  data_inceput text,
  data_sfarsit text,
  locul text,
  participanti text,
  scopul text,
  loc_cazare text,
  activitati_derulate text,
  activitati_viitoare text,
  echipament_utilizat text,
  echipament_viitor text,
  drive_url text
);
`;
}

for (let i = 0; i < rows.length; i += BATCH_SIZE) {
  const batch = rows.slice(i, i + BATCH_SIZE);
  const idx = String(Math.floor(i / BATCH_SIZE) + 1).padStart(3, "0");
  writeFileSync(join(BATCH_DIR, `batch-${idx}.sql`), sqlForBatch(batch, i / BATCH_SIZE + 1), "utf8");
}

console.log(`Wrote ${Math.ceil(rows.length / BATCH_SIZE)} batches to ${BATCH_DIR}`);
