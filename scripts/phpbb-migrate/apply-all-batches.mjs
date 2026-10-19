/**
 * Citește batch-*.sql și le aplică prin variabila SUPABASE_SERVICE_ROLE_KEY + REST nu merge (RLS).
 * Rulează: SUPABASE_SERVICE_ROLE_KEY=... node scripts/phpbb-migrate/apply-all-batches.mjs
 *
 * Fără service role, folosește importul din Cursor (Supabase MCP execute_sql) batch cu batch.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = resolve(import.meta.dirname, "../..");
const BATCH_DIR = join(ROOT, "migration-output/phpbb-insert-batches");
const STATE = join(ROOT, "migration-output/phpbb-import-state.json");

function loadEnv() {
  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Setează SUPABASE_SERVICE_ROLE_KEY în .env (Dashboard → API → service_role).");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

const files = readdirSync(BATCH_DIR)
  .filter((f) => f.startsWith("batch-") && f.endsWith(".sql"))
  .sort();

const state = existsSync(STATE)
  ? JSON.parse(readFileSync(STATE, "utf8"))
  : { imported_post_ids: [], applied_batches: [] };
const applied = new Set(state.applied_batches ?? []);

for (const file of files) {
  if (applied.has(file)) {
    console.log(`skip ${file}`);
    continue;
  }
  const sql = readFileSync(join(BATCH_DIR, file), "utf8").replace(/^--[^\n]*\n/, "");
  const { error } = await supabase.rpc("exec_sql", { query: sql });
  if (error) {
    console.error(`${file} failed:`, error.message);
    process.exit(1);
  }
  applied.add(file);
  state.applied_batches = [...applied];
  writeFileSync(STATE, JSON.stringify(state, null, 2));
  console.log(`ok ${file}`);
}

console.log("Done.");
