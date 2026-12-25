#!/usr/bin/env node
/**
 * newmall — run a SQL file on the Supabase Postgres from the terminal.
 *
 * Replaces copy-pasting migrations into the Supabase SQL Editor. Needs the
 * direct Postgres connection string in `.env`:
 *
 *   SUPABASE_DB_URL=postgresql://postgres.<project-ref>:<db-password>@aws-0-<region>.pooler.supabase.com:5432/postgres
 *
 * Get it from Supabase Dashboard → Project Settings → Database → Connection
 * string → "Session pooler" (IPv4-friendly). Never commit this value.
 *
 * Usage:
 *   node scripts/db_exec.mjs supabase/migrations/20261225000006_aisle_gap.sql
 *   node scripts/db_exec.mjs --sql "select count(*) from floor_features"
 *
 * The SQL runs inside one transaction: an error rolls everything back.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readEnv(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    out[t.slice(0, i).trim()] = t
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return out;
}

const env = readEnv(path.join(root, ".env"));
const url = env.SUPABASE_DB_URL;
if (!url) {
  console.error(
    "Missing SUPABASE_DB_URL in .env.\n" +
      "Add it from Supabase Dashboard → Project Settings → Database → " +
      "Connection string → Session pooler.",
  );
  process.exit(1);
}

const args = process.argv.slice(2);
let sql = "";
let source = "";
if (args[0] === "--sql") {
  sql = args[1] ?? "";
  source = "--sql";
} else if (args[0]) {
  const file = path.resolve(root, args[0]);
  sql = fs.readFileSync(file, "utf8");
  source = args[0];
} else {
  console.error('Usage: node scripts/db_exec.mjs <file.sql> | --sql "<query>"');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});

try {
  await client.connect();
  await client.query("begin");
  const result = await client.query(sql);
  await client.query("commit");
  const results = Array.isArray(result) ? result : [result];
  const last = results[results.length - 1];
  if (last?.rows?.length) console.table(last.rows);
  console.log(`OK — ${source} (${results.length} statement result(s))`);
} catch (error) {
  try {
    await client.query("rollback");
  } catch {
    // the connection may already be gone — the original error matters more
  }
  console.error(`SQL failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
