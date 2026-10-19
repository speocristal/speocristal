#!/usr/bin/env npx tsx
/**
 * Migrare rapoarte de tură din dump-uri phpBB (SQL) → Supabase + opțional R2.
 *
 * Exemple:
 *   npx tsx scripts/migrate-phpbb-rapoarte.ts
 *   npx tsx scripts/migrate-phpbb-rapoarte.ts --apply
 *   npx tsx scripts/migrate-phpbb-rapoarte.ts --apply --files-dir=/path/to/phpbb/files
 */

import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sanitizeHtml from "sanitize-html";
import { buildMigrationRapoarte } from "./phpbb-migrate/build-rapoarte";
import { loadPhpbbAttachments, loadPhpbbPosts } from "./phpbb-migrate/load-phpbb-dumps";
import type { MigrationRaportPreview } from "./phpbb-migrate/types";
import { uploadLocalImageFile } from "./phpbb-migrate/r2-upload";

const ROOT = resolve(import.meta.dirname, "..");
const DEFAULT_POSTS = join(ROOT, "phpbbgb_posts.sql");
const DEFAULT_ATTACHMENTS = join(ROOT, "phpbbgb_attachments.sql");
const OUTPUT_DIR = join(ROOT, "migration-output");
const STATE_PATH = join(OUTPUT_DIR, "phpbb-import-state.json");

type ImportState = { imported_post_ids: number[] };

function loadEnvFile() {
  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) {
    return;
  }
  const text = readFileSync(envPath, "utf8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      continue;
    }
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv: string[]) {
  let apply = false;
  let postsPath = DEFAULT_POSTS;
  let attachmentsPath = DEFAULT_ATTACHMENTS;
  let filesDir: string | null = null;
  let startNr: number | null = null;
  let forumIds: number[] | undefined;

  for (const arg of argv) {
    if (arg === "--apply") {
      apply = true;
      continue;
    }
    if (arg.startsWith("--posts=")) {
      postsPath = resolve(arg.slice("--posts=".length));
      continue;
    }
    if (arg.startsWith("--attachments=")) {
      attachmentsPath = resolve(arg.slice("--attachments=".length));
      continue;
    }
    if (arg.startsWith("--files-dir=")) {
      filesDir = resolve(arg.slice("--files-dir=".length));
      continue;
    }
    if (arg.startsWith("--start-nr=")) {
      startNr = Number(arg.slice("--start-nr=".length));
      continue;
    }
    if (arg.startsWith("--forum-ids=")) {
      forumIds = arg
        .slice("--forum-ids=".length)
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n));
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      console.log(`Usage: npx tsx scripts/migrate-phpbb-rapoarte.ts [options]

  (default)     Generează migration-output/phpbb-rapoarte-preview.json
  --apply       Inserează în Supabase (necesită SUPABASE_SERVICE_ROLE_KEY)
  --files-dir=  Folder phpBB files/ pentru upload R2 la --apply
  --forum-ids=  Ex: 29,30,31,26,28 (implicit: acestea)
  --start-nr=   Primul nr raport (altfel max existent + 1)
  --posts=      Cale phpbbgb_posts.sql
  --attachments= Cale phpbbgb_attachments.sql
`);
      process.exit(0);
    }
  }

  return { apply, postsPath, attachmentsPath, filesDir, startNr, forumIds };
}

function slugForNr(nr: number) {
  return `raport-tura-${nr}`;
}

function sanitizeActivitatiHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "a", "hr", "ul", "ol", "li", "h2", "h3"],
    allowedAttributes: { a: ["href", "rel", "target"] },
    allowedSchemes: ["http", "https", "mailto"],
  }).trim();
}

function readState(): ImportState {
  if (!existsSync(STATE_PATH)) {
    return { imported_post_ids: [] };
  }
  return JSON.parse(readFileSync(STATE_PATH, "utf8")) as ImportState;
}

function writeState(state: ImportState) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

async function resolveStartNr(supabase: ReturnType<typeof createServiceClient>, startNr: number | null) {
  if (startNr != null && Number.isInteger(startNr) && startNr > 0) {
    return startNr;
  }
  const { data, error } = await supabase.from("rapoarte_tura").select("nr").order("nr", { ascending: false }).limit(1);
  if (error) {
    throw new Error(error.message);
  }
  const max = data?.[0]?.nr ?? 0;
  return max + 1;
}

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL și SUPABASE_SERVICE_ROLE_KEY sunt necesare pentru --apply");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function uploadGalerie(
  preview: MigrationRaportPreview,
  filesDir: string,
): Promise<string[]> {
  const urls: string[] = [];
  const year = preview.data_inceput.slice(0, 4);
  const month = preview.data_inceput.slice(5, 7);

  for (const item of preview.galerie_pending) {
    if (!item.file_found) {
      continue;
    }
    const localPath = join(filesDir, item.physical_filename);
    const mime = item.mimetype || "image/jpeg";
    const safeName = item.real_filename.replace(/[^\w.-]+/g, "_").slice(0, 80);
    const keyBase = `rapoarte-tura/${year}/${month}/phpbb-${preview.source.phpbb_post_id}-${item.attach_id}-${safeName}`;
    const url = await uploadLocalImageFile(localPath, mime, keyBase);
    urls.push(url);
    if (urls.length >= 15) {
      break;
    }
  }
  return urls;
}

async function applyPreviews(
  previews: MigrationRaportPreview[],
  filesDir: string | null,
  startNr: number | null,
) {
  const supabase = createServiceClient();
  const state = readState();
  const imported = new Set(state.imported_post_ids);
  let nr = await resolveStartNr(supabase, startNr);

  let inserted = 0;
  let skipped = 0;

  for (const preview of previews) {
    if (imported.has(preview.source.phpbb_post_id)) {
      skipped++;
      continue;
    }

    let galerie: string[] = [];
    if (filesDir && preview.galerie_pending.some((g) => g.file_found)) {
      galerie = await uploadGalerie(preview, filesDir);
    }

    const row = {
      nr,
      nume: preview.nume,
      slug: slugForNr(nr),
      intocmit: preview.intocmit || "Migrare phpBB",
      data_inceput: preview.data_inceput,
      data_sfarsit: preview.data_sfarsit,
      locul: preview.locul,
      participanti: preview.participanti,
      scopul: preview.scopul,
      loc_cazare: preview.loc_cazare,
      activitati_derulate: sanitizeActivitatiHtml(preview.activitati_derulate) || "<p></p>",
      activitati_viitoare: preview.activitati_viitoare,
      echipament_utilizat: preview.echipament_utilizat,
      echipament_viitor: preview.echipament_viitor,
      echipament_lasat_in_pestera: null,
      fisa_echipare: null,
      imagine_coperta: galerie[0] ?? null,
      galerie,
      galerie_sedinta: [] as string[],
      drive_url: preview.drive_url,
    };

    const { error } = await supabase.from("rapoarte_tura").insert(row);
    if (error) {
      if (error.code === "23505") {
        console.error(`Conflict nr ${nr} pentru post ${preview.source.phpbb_post_id}: ${error.message}`);
        nr++;
        continue;
      }
      throw new Error(`Insert post ${preview.source.phpbb_post_id}: ${error.message}`);
    }

    imported.add(preview.source.phpbb_post_id);
    state.imported_post_ids = [...imported];
    writeState(state);
    console.log(`✓ nr ${nr} — ${preview.nume} (phpbb post ${preview.source.phpbb_post_id})`);
    nr++;
    inserted++;
  }

  console.log(`\nGata: ${inserted} inserate, ${skipped} sărite (deja importate).`);
}

async function main() {
  loadEnvFile();
  const args = parseArgs(process.argv.slice(2));

  if (!existsSync(args.postsPath)) {
    console.error(`Lipsește ${args.postsPath}`);
    process.exit(1);
  }

  const posts = loadPhpbbPosts(args.postsPath);
  const attachments = existsSync(args.attachmentsPath)
    ? loadPhpbbAttachments(args.attachmentsPath)
    : [];

  console.log(`Postări încărcate: ${posts.length}, atașamente: ${attachments.length}`);

  const previews = buildMigrationRapoarte(posts, attachments, {
    forumIds: args.forumIds,
    filesDir: args.filesDir,
  });

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const previewPath = join(OUTPUT_DIR, "phpbb-rapoarte-preview.json");
  writeFileSync(previewPath, `${JSON.stringify(previews, null, 2)}\n`, "utf8");

  const withImages = previews.filter((p) => p.galerie_pending.length > 0).length;
  const missingFiles = previews.filter((p) =>
    p.galerie_pending.some((g) => !g.file_found),
  ).length;

  console.log(`Rapoarte extrase: ${previews.length} → ${previewPath}`);
  console.log(`Cu imagini în SQL: ${withImages}; fără fișiere locale: ${missingFiles}`);

  if (args.apply) {
    await applyPreviews(previews, args.filesDir, args.startNr);
  } else {
    console.log("\nDry-run. Verifică JSON-ul, apoi: npx tsx scripts/migrate-phpbb-rapoarte.ts --apply [--files-dir=...]");
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
