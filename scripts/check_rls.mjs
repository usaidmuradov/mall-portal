#!/usr/bin/env node
/**
 * newmall — RLS permission checks (Stage 3.5).
 *
 * Signs in as the demo accounts and probes the Data API like a real client,
 * proving that Row Level Security is the second guard layer:
 *   - anon: reads public data only; no writes;
 *   - tenant: sees own links + own profile; cannot update stores or other
 *     profiles; submits change_requests only for own stores; no audit writes;
 *   - content_manager: reads all profiles/links, may update stores, cannot
 *     change roles (superadmin only);
 *   - superadmin: manages profiles.
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
 * SUPABASE_SERVICE_ROLE_KEY and DEMO_PASSWORD from .env. Cleans up after
 * itself. Exit code 0 = all checks passed.
 *
 * Usage: node scripts/check_rls.mjs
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
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const password = env.DEMO_PASSWORD;
if (!base || !anonKey || !serviceKey || !password) {
  console.error("Missing env values (URL, anon key, service key, DEMO_PASSWORD).");
  process.exit(1);
}

async function rest(pathname, { method = "GET", token, service = false, body, headers = {} } = {}) {
  // no token + no `service` → the anon role (what an anonymous browser sees)
  const key = service ? serviceKey : anonKey;
  const bearer = service ? serviceKey : (token ?? anonKey);
  const res = await fetch(`${base}/rest/v1/${pathname}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${bearer}`,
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

async function tokenFor(email) {
  const res = await fetch(`${base}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error(`no token for ${email}`);
  return data.access_token;
}

let failures = 0;
function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? ` (${detail})` : ""}`);
}
const count = (result) => (Array.isArray(result.data) ? result.data.length : -1);
const blocked = (result) => !result.ok || (Array.isArray(result.data) && result.data.length === 0);

/* ---------------------------- fixture lookup ---------------------------- */
const usersRes = await fetch(`${base}/auth/v1/admin/users?per_page=1000`, {
  headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
});
const authUsers = (await usersRes.json()).users ?? [];
const uid = Object.fromEntries(authUsers.map((u) => [u.email, u.id]));
const storesRes = await rest("stores?select=id,slug", { service: true });
const sid = Object.fromEntries(storesRes.data.map((s) => [s.slug, s.id]));
// Expected counts come from the live data, not hardcoded numbers.
const allLinks = await rest("store_tenants?select=user_id", { service: true });
const totalLinks = allLinks.data.length;
const allProfiles = await rest("profiles?select=id", { service: true });
const totalProfiles = allProfiles.data.length;
const ownLinks = allLinks.data.filter(
  (row) => row.user_id === uid["tenant1@newmall.uz"],
).length;

const tenant1 = await tokenFor("tenant1@newmall.uz");
const manager = await tokenFor("content@newmall.uz");
const superadmin = await tokenFor("superadmin@newmall.uz");

/* --------------------------------- anon --------------------------------- */
check("anon reads active stores", count(await rest("stores?select=id")) >= 30);
// Stage 6.4: floor_features (map context) is public read, admin write only.
check("anon reads floor features", count(await rest("floor_features?select=id")) >= 28);
check("anon cannot read profiles", count(await rest("profiles?select=id")) === 0);
check("anon cannot read store_tenants", count(await rest("store_tenants?select=store_id")) === 0);
check("anon cannot read events", count(await rest("events?select=id")) === 0);
check("anon cannot insert stores", !(await rest("stores", { method: "POST", body: { slug: "x" } })).ok);
check("anon cannot insert floor_features", !(await rest("floor_features", { method: "POST", body: { floor_id: 1, kind: "info", polygon: "0,0 10,0 10,10" } })).ok);
check("anon cannot insert events", !(await rest("events", { method: "POST", body: { type: "search" } })).ok);
// Stage 5.2: the rate_limits table + hit_rate_limit() are service-role only.
check("anon cannot read rate_limits", blocked(await rest("rate_limits?select=key")));
const anonLimit = await rest("rpc/hit_rate_limit", { method: "POST", body: { p_key: "rls-anon", p_limit: 5, p_window_seconds: 60 } });
check("anon cannot call hit_rate_limit", !anonLimit.ok);

// an inactive store — and its products and active promos — is hidden from anon
// (temporary flip + probe promo, restored below). The last two checks need
// migration 20261224000001_active_store_content_rls.sql (Stage 5.5).
const optika = sid["optika-plyus"];
const optikaProduct = await rest(`products?select=id&store_id=eq.${optika}&limit=1`, { service: true });
const optikaProductId = optikaProduct.data?.[0]?.id ?? 0;
const probePromo = await rest("promos", {
  method: "POST",
  service: true,
  headers: { Prefer: "return=representation" },
  body: {
    store_id: optika,
    title_uz: "RLS probe",
    title_ru: "RLS probe",
    description_uz: "",
    description_ru: "",
    starts_at: new Date(Date.now() - 3_600_000).toISOString(),
    ends_at: new Date(Date.now() + 86_400_000).toISOString(),
    is_active: true,
  },
});
const probePromoId = probePromo.data?.[0]?.id ?? 0;
check("anon reads an active promo before the flip", probePromoId > 0 && count(await rest(`promos?select=id&id=eq.${probePromoId}`)) === 1);
await rest(`stores?id=eq.${optika}`, { method: "PATCH", service: true, headers: { Prefer: "return=minimal" }, body: { is_active: false } });
check("anon does not see an inactive store", count(await rest("stores?select=id&slug=eq.optika-plyus")) === 0);
check("anon cannot read products of an inactive store", optikaProductId > 0 && count(await rest(`products?select=id&id=eq.${optikaProductId}`)) === 0);
check("anon cannot read active promos of an inactive store", probePromoId > 0 && count(await rest(`promos?select=id&id=eq.${probePromoId}`)) === 0);
await rest(`stores?id=eq.${optika}`, { method: "PATCH", service: true, headers: { Prefer: "return=minimal" }, body: { is_active: true } });
if (probePromoId > 0) {
  await rest(`promos?id=eq.${probePromoId}`, { method: "DELETE", service: true, headers: { Prefer: "return=minimal" } });
}

/* -------------------------------- tenant -------------------------------- */
check(
  `tenant sees only own store links (${ownLinks} of ${totalLinks})`,
  count(await rest("store_tenants?select=store_id", { token: tenant1 })) === ownLinks && ownLinks < totalLinks,
);
check("tenant sees only own profile", count(await rest("profiles?select=id", { token: tenant1 })) === 1);
check("tenant cannot update stores", blocked(await rest(`stores?id=eq.${sid["choyxona-kafe"]}`, { method: "PATCH", token: tenant1, headers: { Prefer: "return=representation" }, body: { name_uz: "Hacked" } })));
check("tenant insert into stores is rejected", !(await rest("stores", { method: "POST", token: tenant1, body: { slug: "hack-test", name_uz: "x", name_ru: "x", category_id: 1, floor_id: 1 } })).ok);
check("tenant cannot insert floor_features", !(await rest("floor_features", { method: "POST", token: tenant1, body: { floor_id: 1, kind: "info", polygon: "0,0 10,0 10,10" } })).ok);
const ownRequest = await rest("change_requests", { method: "POST", token: tenant1, headers: { Prefer: "return=representation" }, body: { store_id: sid["nur-moda"], submitted_by: uid["tenant1@newmall.uz"], kind: "store_update", payload: { rls_check: true } } });
check("tenant submits change_request for own store", ownRequest.ok && Array.isArray(ownRequest.data) && ownRequest.data.length === 1);
check("tenant cannot submit for another store", !(await rest("change_requests", { method: "POST", token: tenant1, body: { store_id: sid["choyxona-kafe"], submitted_by: uid["tenant1@newmall.uz"], kind: "store_update", payload: {} } })).ok);
if (ownRequest.ok && ownRequest.data?.[0]?.id) {
  await rest(`change_requests?id=eq.${ownRequest.data[0].id}`, { method: "DELETE", service: true });
}
check("tenant cannot write audit_log", !(await rest("audit_log", { method: "POST", token: tenant1, body: { actor_id: uid["tenant1@newmall.uz"], action: "hack" } })).ok);
const selfPromote = await rest(`profiles?id=eq.${uid["tenant1@newmall.uz"]}`, { method: "PATCH", token: tenant1, headers: { Prefer: "return=representation" }, body: { role: "superadmin" } });
check("tenant cannot change own role", blocked(selfPromote));
check("tenant reads audit_log: blocked", blocked(await rest("audit_log?select=id", { token: tenant1 })));
const tenantLimit = await rest("rpc/hit_rate_limit", { method: "POST", token: tenant1, body: { p_key: "rls-tenant", p_limit: 5, p_window_seconds: 60 } });
check("tenant cannot call hit_rate_limit", !tenantLimit.ok);

/* ---------------------------- content_manager ---------------------------- */
check(`manager reads all profiles (${totalProfiles})`, count(await rest("profiles?select=id", { token: manager })) === totalProfiles);
check(`manager reads all store links (${totalLinks})`, count(await rest("store_tenants?select=store_id", { token: manager })) === totalLinks);
const managerUpdate = await rest(`stores?id=eq.${sid["nur-moda"]}`, { method: "PATCH", token: manager, headers: { Prefer: "return=representation" }, body: { hours: "10:00-22:00" } });
check("manager updates a store", managerUpdate.ok && Array.isArray(managerUpdate.data) && managerUpdate.data.length === 1);
const managerFloor = await rest("floors?select=id&limit=1", { service: true });
const managerFeature = await rest("floor_features", {
  method: "POST",
  token: manager,
  headers: { Prefer: "return=representation" },
  body: { floor_id: managerFloor.data?.[0]?.id ?? 1, kind: "info", label_uz: "rls probe", label_ru: "rls probe", polygon: "0,0 10,0 10,10" },
});
check("manager can write floor features", managerFeature.ok && Array.isArray(managerFeature.data) && managerFeature.data.length === 1);
if (managerFeature.data?.[0]?.id) {
  await rest(`floor_features?id=eq.${managerFeature.data[0].id}`, { method: "DELETE", service: true });
}
check("manager cannot change roles", blocked(await rest(`profiles?id=eq.${uid["tenant2@newmall.uz"]}`, { method: "PATCH", token: manager, headers: { Prefer: "return=representation" }, body: { role: "content_manager" } })));

/* ------------------------------- superadmin ------------------------------- */
const adminUpdate = await rest(`profiles?id=eq.${uid["tenant2@newmall.uz"]}`, { method: "PATCH", token: superadmin, headers: { Prefer: "return=representation" }, body: { full_name: "Sardor Aliyev" } });
check("superadmin updates profiles", adminUpdate.ok && Array.isArray(adminUpdate.data) && adminUpdate.data.length === 1);
check(`superadmin reads all store links (${totalLinks})`, count(await rest("store_tenants?select=store_id", { token: superadmin })) === totalLinks);

/* ---------------------------- moderation (4.2) ---------------------------- */
const testRequest = await rest("change_requests", {
  method: "POST",
  service: true,
  headers: { Prefer: "return=representation" },
  body: {
    store_id: sid["nur-moda"],
    submitted_by: uid["tenant1@newmall.uz"],
    kind: "store_update",
    payload: {},
  },
});
const testRequestId = testRequest.data?.[0]?.id;
check(
  "tenant cannot update change_requests",
  blocked(
    await rest(`change_requests?id=eq.${testRequestId}`, {
      method: "PATCH",
      token: tenant1,
      headers: { Prefer: "return=representation" },
      body: { status: "approved" },
    }),
  ),
);
check(
  "anon cannot insert change_requests",
  !(
    await rest("change_requests", {
      method: "POST",
      body: {
        store_id: sid["nur-moda"],
        submitted_by: uid["tenant1@newmall.uz"],
        kind: "store_update",
        payload: {},
      },
    })
  ).ok,
);
const managerReview = await rest(`change_requests?id=eq.${testRequestId}`, {
  method: "PATCH",
  token: manager,
  headers: { Prefer: "return=representation" },
  body: { status: "approved", review_note: "rls check" },
});
check(
  "manager can review change_requests",
  managerReview.ok &&
    Array.isArray(managerReview.data) &&
    managerReview.data.length === 1,
);
if (testRequestId) {
  await rest(`change_requests?id=eq.${testRequestId}`, {
    method: "DELETE",
    service: true,
  });
}

/* --------------------------- rate limiting (5.2) --------------------------- */
const rlsLimitKey = `rls-check-${Date.now()}`;
const serviceLimit = await rest("rpc/hit_rate_limit", { method: "POST", service: true, body: { p_key: rlsLimitKey, p_limit: 2, p_window_seconds: 60 } });
check(
  "service can call hit_rate_limit",
  serviceLimit.ok && Array.isArray(serviceLimit.data) && serviceLimit.data[0]?.allowed === true,
);
await rest(`rate_limits?key=eq.${encodeURIComponent(rlsLimitKey)}`, { method: "DELETE", service: true });

/* ----------------------------- storage (6.1) ----------------------------- */
// 1x1 transparent PNG — the `media` bucket only accepts image/jpeg|png|webp.
const probePng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0ioAAAAASUVORK5CYII=",
  "base64",
);
async function storageUpload(objectPath, token) {
  const res = await fetch(`${base}/storage/v1/object/media/${objectPath}`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token ?? anonKey}`,
      "Content-Type": "image/png",
      "x-upsert": "true",
    },
    body: probePng,
  });
  return res.ok;
}
async function storageDelete(objectPath) {
  await fetch(`${base}/storage/v1/object/media/${objectPath}`, {
    method: "DELETE",
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
}
const ownLinksRes = await rest(
  `store_tenants?select=store_id&user_id=eq.${uid["tenant1@newmall.uz"]}`,
  { service: true },
);
const ownStoreIds = (ownLinksRes.data ?? []).map((row) => row.store_id);
const ownStoreId = ownStoreIds[0];
const foreignStoreId = Object.values(sid).find((id) => !ownStoreIds.includes(id));
check("anon cannot upload to media", !(await storageUpload(`stores/${foreignStoreId}/rls-anon.png`, null)));
const ownPath = `stores/${ownStoreId}/rls-tenant.png`;
const ownUpload = await storageUpload(ownPath, tenant1);
check("tenant uploads to own store folder", ownUpload);
if (ownUpload) await storageDelete(ownPath);
const foreignUpload = await storageUpload(`stores/${foreignStoreId}/rls-tenant.png`, tenant1);
check("tenant cannot upload to another store folder", !foreignUpload);
if (foreignUpload) await storageDelete(`stores/${foreignStoreId}/rls-tenant.png`);

console.log(failures === 0 ? "\nRLS check: all checks passed" : `\nRLS check: ${failures} check(s) failed`);
process.exit(failures === 0 ? 0 : 1);

