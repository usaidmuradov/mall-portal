#!/usr/bin/env node
/**
 * newmall — reset a lost authenticator (Stage 5.1 recovery path).
 *
 * Admin accounts (superadmin, content_manager) must use TOTP 2FA via Supabase
 * MFA. If an admin loses the authenticator device, run this script from a
 * trusted machine: it deletes every MFA factor of that account with the
 * service-role key (Admin API), and the next login goes through enrolment
 * again (QR code on /2fa).
 *
 * Usage: node scripts/reset_mfa.mjs email@newmall.uz
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.
 * Talks to the Auth Admin REST API with fetch (same style as seed_users.mjs;
 * @supabase/supabase-js needs a native WebSocket, which Node 20 lacks).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readEnv(file) {
  const out = {};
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
const base = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
if (!base || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}
const email = (process.argv[2] ?? "").trim().toLowerCase();
if (!email) {
  console.error("Usage: node scripts/reset_mfa.mjs <email>");
  process.exit(1);
}

async function api(pathname, method = "GET") {
  const res = await fetch(base + pathname, {
    method,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  return { status: res.status, ok: res.ok, data };
}

const usersRes = await api("/auth/v1/admin/users?per_page=1000");
if (!usersRes.ok) {
  console.error("list users failed:", usersRes.status, usersRes.data);
  process.exit(1);
}
const user = (usersRes.data.users ?? []).find(
  (candidate) => (candidate.email ?? "").toLowerCase() === email,
);
if (!user) {
  console.error(`No account with email ${email}`);
  process.exit(1);
}

const factorsRes = await api(`/auth/v1/admin/users/${user.id}/factors`);
if (!factorsRes.ok) {
  console.error("list factors failed:", factorsRes.status, factorsRes.data);
  process.exit(1);
}
const factors = Array.isArray(factorsRes.data) ? factorsRes.data : [];
if (factors.length === 0) {
  console.log(`${email}: no MFA factors — nothing to reset`);
  process.exit(0);
}
for (const factor of factors) {
  const removed = await api(
    `/auth/v1/admin/users/${user.id}/factors/${factor.id}`,
    "DELETE",
  );
  if (!removed.ok) {
    console.error(`delete factor ${factor.id} failed:`, removed.status, removed.data);
    process.exit(1);
  }
  console.log(`deleted factor ${factor.id} (${factor.factor_type ?? "?"}, ${factor.status ?? "?"})`);
}
console.log(`${email}: MFA reset — the next login will ask to enrol the authenticator again`);
