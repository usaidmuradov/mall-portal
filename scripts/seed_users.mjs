#!/usr/bin/env node
/**
 * newmall — Stage 3 demo accounts (Supabase Auth Admin API).
 *
 * Creates (or updates) four demo accounts and links roles / stores:
 *   superadmin@newmall.uz  → profiles.role = superadmin
 *   content@newmall.uz     → profiles.role = content_manager
 *   tenant1@newmall.uz     → profiles.role = tenant, stores: nur-moda, zilola-libos, malika-boutique
 *   tenant2@newmall.uz     → profiles.role = tenant, stores: choyxona-kafe
 *
 * Idempotent: existing users are kept, their password is reset to
 * DEMO_PASSWORD and role + store links are re-applied (so the script also
 * repairs a demo account whose password was changed during a review).
 * Password: comes from DEMO_PASSWORD (environment or local .env) — never
 * stored in the repo or README (docs/OPEN_QUESTIONS.md #25); the credentials
 * are shared only in the submission channel. These are DEMO accounts for the
 * portfolio review — rotate or delete them before any real launch.
 * Reads NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and
 * SUPABASE_SERVICE_ROLE_KEY from .env (never hardcode keys).
 *
 * Usage: DEMO_PASSWORD=... node scripts/seed_users.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ACCOUNTS = [
  {
    email: "superadmin@newmall.uz",
    fullName: "Aziz Karimov",
    role: "superadmin",
    stores: [],
  },
  {
    email: "content@newmall.uz",
    fullName: "Dilnoza Rahimova",
    role: "content_manager",
    stores: [],
  },
  {
    email: "tenant1@newmall.uz",
    fullName: "Nodira Yusupova",
    role: "tenant",
    stores: ["nur-moda", "zilola-libos", "malika-boutique"],
  },
  {
    email: "tenant2@newmall.uz",
    fullName: "Sardor Aliyev",
    role: "tenant",
    stores: ["choyxona-kafe"],
  },
];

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
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? env.DEMO_PASSWORD ?? "";
const base = (env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!base || !serviceKey || !anonKey) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in .env",
  );
  process.exit(1);
}
if (DEMO_PASSWORD.length < 6) {
  console.error(
    "Set DEMO_PASSWORD (min 6 chars) in the environment or .env — demo passwords are never stored in the repo.",
  );
  process.exit(1);
}

async function api(
  pathname,
  { method = "GET", body, auth = "service", headers = {} } = {},
) {
  const key = auth === "anon" ? anonKey : serviceKey;
  const res = await fetch(base + pathname, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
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
const users = new Map(
  (usersRes.data.users ?? []).map((u) => [u.email.toLowerCase(), u]),
);

const storesRes = await api("/rest/v1/stores?select=id,slug");
if (!storesRes.ok) {
  console.error("stores failed:", storesRes.status, storesRes.data);
  process.exit(1);
}
const storeId = new Map(storesRes.data.map((s) => [s.slug, s.id]));

let created = 0;
let existing = 0;

for (const acc of ACCOUNTS) {
  let user = users.get(acc.email);
  if (!user) {
    const createdRes = await api("/auth/v1/admin/users", {
      method: "POST",
      body: {
        email: acc.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: acc.fullName },
      },
    });
    if (!createdRes.ok) {
      console.error(
        `create ${acc.email} failed:`,
        createdRes.status,
        createdRes.data,
      );
      process.exit(1);
    }
    user = createdRes.data;
    created += 1;
  } else {
    // Keep the demo logins usable: reset the password to DEMO_PASSWORD and
    // make sure the email is confirmed (an account whose password was changed
    // during a review otherwise locks the demo out).
    const updatedRes = await api(`/auth/v1/admin/users/${user.id}`, {
      method: "PUT",
      body: { password: DEMO_PASSWORD, email_confirm: true },
    });
    if (!updatedRes.ok) {
      console.error(
        `reset password ${acc.email} failed:`,
        updatedRes.status,
        updatedRes.data,
      );
      process.exit(1);
    }
    existing += 1;
  }

  // The handle_new_user trigger created the profile row — set role + name.
  const patch = await api(`/rest/v1/profiles?id=eq.${user.id}`, {
    method: "PATCH",
    body: { role: acc.role, full_name: acc.fullName },
    headers: { Prefer: "return=minimal" },
  });
  if (!patch.ok) {
    console.error(
      `profile patch ${acc.email} failed:`,
      patch.status,
      patch.data,
    );
    process.exit(1);
  }

  if (acc.stores.length > 0) {
    const links = await api(
      `/rest/v1/store_tenants?select=store_id&user_id=eq.${user.id}`,
    );
    const have = new Set((links.data ?? []).map((row) => row.store_id));
    const missing = acc.stores
      .map((slug) => ({ slug, id: storeId.get(slug) }))
      .filter((row) => row.id && !have.has(row.id));
    if (missing.length > 0) {
      const insert = await api("/rest/v1/store_tenants", {
        method: "POST",
        body: missing.map((row) => ({ store_id: row.id, user_id: user.id })),
        headers: { Prefer: "return=minimal" },
      });
      if (!insert.ok) {
        console.error(
          `store link ${acc.email} failed:`,
          insert.status,
          insert.data,
        );
        process.exit(1);
      }
    }
  }
}

// Verify: password sign-in through the Auth token endpoint (anon key).
let failures = 0;
for (const acc of ACCOUNTS) {
  const res = await api("/auth/v1/token?grant_type=password", {
    method: "POST",
    auth: "anon",
    body: { email: acc.email, password: DEMO_PASSWORD },
  });
  const ok = res.ok && typeof res.data?.access_token === "string";
  if (!ok) failures += 1;
  console.log(
    `${ok ? "OK  " : "FAIL"} ${acc.email} (${acc.role}${acc.stores.length ? `, ${acc.stores.length} stores` : ""})`,
  );
}
console.log(
  `users created: ${created}, existing: ${existing}, passwords verified: ${ACCOUNTS.length - failures}/${ACCOUNTS.length}`,
);
process.exit(failures === 0 ? 0 : 1);
