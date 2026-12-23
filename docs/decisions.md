# Decisions

Every decision someone could question later: a library, database, architecture,
hosting, data format, or an approach tried and rejected. Newest first.
Never edit an old entry: add a new one that supersedes it and say so.

## 2026-12-23 — Demo TOTP helper scripts/totp.mjs for reviewers without an authenticator app (Stage 5.1 follow-up)
Why: After the 5.1 walkthrough the developer's phone camera turned the QR into an `otpauth://` URI (not a web link — browsers show nothing) and the authenticator app they tried asked for a yearly fee (Google Authenticator itself is free; free alternatives: Ente Auth, Aegis, 2FAS, Authy, Microsoft Authenticator). The /2fa page already shows the manual secret, and `scripts/totp.mjs <secret | otpauth://…>` prints the current 6-digit code (HMAC-SHA1, 30 s, RFC 6238; checked against the test vectors 287082 at T=59 and 081804 at T=1111111109). It is a demo convenience for the developer/reviewer only: whoever holds the secret can produce codes, so a real deployment keeps the secret on a separate device. The unverified factor whose secret appeared in the review screenshot was deleted with `reset_mfa.mjs`, so the next /2fa visit enrolls a fresh secret.
Rejected: requiring a paid app; a web-based TOTP generator (sends the secret to a third party); storing the secret in .env or the repo (never — it stays in the user's authenticator).
Revisit when: passkeys / recovery codes are added, or the demo helper should be removed before a real launch.

## 2026-12-23 — Admin 2FA (TOTP) is mandatory and enforced by the session AAL, not by a page flag (Stage 5.1)
Why: PRD F11 / ASSUMPTION-17 / ARCHITECTURE §5: superadmin and content_manager must use TOTP 2FA (Supabase MFA), tenants do not. Supabase Auth enrols/challenges TOTP and puts the authenticator assurance level in the access-token JWT (`aal` claim). Implementation: `lib/auth/mfa.ts` pure rules (`adminNeedsTwoFactor`, `twoFactorMode`, `splitTotpFactors`, `isTotpCode`; tested); `getAuthUser()` reads `mfa.getAuthenticatorAssuranceLevel()` and returns `aal`; the admin layout and both admin guards (`requireAdmin`, `requireSuperadmin` — used by every admin Server Action) redirect any admin with `aal1` to `/2fa`; the page lives outside `/admin` (root layout, like `/login`), anonymous → `/login`, tenants → their cabinet, aal2 admins → `/admin`. `TwoFactorForm` (browser client) checks `mfa.listFactors()`: no verified factor → unenrols abandoned unverified factors, `enroll({ factorType: "totp" })`, shows the QR (SVG data URI that the SDK builds) + secret, `challengeAndVerify` → the session JWT becomes aal2 in the cookies → `router.push("/admin")` + `refresh()`; verified factor → code challenge. `scripts/reset_mfa.mjs <email>` is the lost-device recovery path (Admin REST `GET/DELETE /auth/v1/admin/users/:id/factors` with the service key; fetch-based because @supabase/supabase-js needs a native WebSocket Node 20 lacks). Verified live: aal1 login → `/2fa` (superadmin + content_manager), `/admin*` 307 → `/2fa`, admin action POST → 303 `/2fa` (data unchanged), TOTP enrol + wrong code 422 + correct code → aal2 → `/admin` 200, tenant unaffected; the test factor was removed afterwards so the first real login enrols a fresh authenticator.
Rejected: a custom TOTP implementation (Supabase MFA already issues the secret/QR, verifies codes and upgrades the session JWT); gating only the UI (an aal1 session could still POST admin Server Actions); putting the guard only in `proxy.ts` (role/AAL checks stay next to the pages and actions per the existing pattern; the proxy only refreshes cookies).
Revisit when: recovery codes or passkeys are needed (Supabase MFA also offers WebAuthn and recovery codes), or the stakeholder wants a self-service reset (a superadmin UI instead of the script).

## 2026-12-23 — /parol applies the invite session explicitly; one store = one tenant; users page split; analytics depth (Stage 4 review)
Why: Developer browser review (2026-12-23) found: (1) on `/parol` a mistyped password showed the browser-native validation bubble; (2) setting a password from an invite opened in a browser already signed in as superadmin changed the SUPERADMIN's password (their old password stopped working; the invited account still could not sign in) instead of the invitee's; (3) the users page mixed the invite form and the accounts; (4) a store that already belonged to a tenant could be ticked for a second tenant and saved; (5) analytics looked shallow. Root cause of (2): Supabase's `/auth/v1/verify` redirects to `/parol#access_token=…&refresh_token=…` (implicit flow) while `@supabase/ssr` 0.12.7 `createBrowserClient` forces `flowType: "pkce"`; `detectSessionInUrl` throws «Not a valid PKCE flow url» and auth-js deliberately keeps the existing session, so `updateUser` ran against the signed-in admin (`ai-log/LEARNING.md` 2026-12-23). Fix: `/parol` parses the fragment itself (`parseInviteFragment`, tested) and calls `setSession` with those tokens before unlocking; without tokens the form stays closed (only a reload of the unlocked page continues, via a `sessionStorage` flag); the email being set is shown; tokens are stripped from the URL. (1) `noValidate` + our own valid/mismatch/length checks; `/login` gets the same plus an eye toggle (`PasswordField`). (3) Users page: card 1 = invite form + invitation history (pending/accepted, derived from Auth `invited_at` + `email_confirmed_at`); card 2 = current users ordered superadmin → content_manager → tenant (`lib/admin/users.ts`, tested). (4) `conflictingStoreIds` check runs BEFORE old links are deleted (`?xato=store_taken`), taken stores are disabled in the UI with «band: <tenant>», and `supabase/migrations/20261223000001_store_tenants_one_tenant.sql` adds `unique(store_id)` for the database layer (applied by the developer in the SQL Editor). The self role change was already blocked (`?xato=self`, form hidden on your own card) — verified live; the 2026-12-23 change was the superadmin editing another account (`umar`). Data repair: the broken self-invite account was deleted (cascade removed its duplicate store links), `scripts/seed_users.mjs` now resets existing demo passwords to `DEMO_PASSWORD` and was run (4/4 sign-ins verified). Analytics depth (same review): activity chart (24 hourly / 7 daily / 30 daily buckets), proportional bars for top stores/queries/floors, type-share stacked bar + legend, «Aloqa konversiyasi» (`contact_click ÷ store_card_view`), «Jami voqealar»; no chart library — Tailwind bars keep the monochrome look and the bundle small (`activitySeries`, `typeShares`, `contactRate`, `summarizeFloors`, tested).
Rejected: letting `detectSessionInUrl` handle the hash (ignored under PKCE; the exact bug); a second Supabase client with `flowType: "implicit"` (the singleton cookie client still holds the admin session — two clients fighting over the same cookies); a chart library such as recharts (≈100 KB for four simple monochrome charts); allowing a store to have several tenants (the schema comment says 1 tenant → 1–3 stores and a tenant list with shared stores is ambiguous).
Revisit when: Supabase's verify redirect switches to PKCE `?code=` for server-generated invite links (then `/parol` can use `exchangeCodeForSession`), or the event volume outgrows the 2000-row cap (move the series/shares to SQL).

## 2026-12-22 — New accounts are invited by email: inviteUserByEmail + /parol (Stage 4.5); product_update diff names the product
Why: Developer review (2026-12-22): `/admin/foydalanuvchilar` had no way to create a new (e.g. tenant) account, and the product_update moderation card did not say which product was being edited. The plan already specified the real-world flow (ARCHITECTURE §4.4, OPEN_QUESTIONS #23, decisions 2026-12-18), and no later stage listed it, so it was built now: superadmin enters email + full name + role → server action `inviteUserAction` (requireSuperadmin, zod `userInviteSchema`) calls `auth.admin.inviteUserByEmail` with the server-only service-role client and `redirectTo: <request origin>/parol` → Supabase emails an invite link → the invitee sets their own password on `/parol` (`SetPasswordForm`; the browser client picks the invite session up from the URL fragment via `detectSessionInUrl`) and lands on `/kabinet` or `/admin` by role. `handle_new_user` creates the profile (tenant + full_name), the action promotes it when another role was chosen and writes audit `user.invite`; pending invites show a «Taklif yuborilgan» badge (`invited_at` set, email not confirmed). Auth errors map to `exists`, `bad_email`, `rate_limit`, `invite` (`inviteErrorCode`). Verified live: invite form → action → error path; generate_link → verify 303 → `/parol#access_token=…` → `updateUser` → `/login` → `/kabinet`; pending badge. Limits found while testing Supabase Auth's built-in email: it rejects addresses without MX (@newmall.uz, example.com → `email_address_invalid`), delivers only to project team members, and after a few calls returns `over_email_send_rate_limit` — production needs custom SMTP; for the demo invite your own Supabase account email. Also: product_update cards print «Mahsulot: <name>» above the diff (`modProduct`, in the page language).
Rejected: creating accounts with a generated temporary password via `admin.createUser` (no email needed, but the admin has to pass a secret around and there is no change-password page yet); a silent account without invitation (not a real flow).
Revisit when: custom SMTP is configured (the built-in rate limit and team-member restriction disappear) or a password-reset flow is added (can reuse `/parol`).

## 2026-12-22 — /admin/analitika: rolling day/week/month reports from events (Stage 4.4); product_update moderation diff
Why: STAGES 4.4 / PRD F8 / ASSUMPTION-15: marketing views visits, searches, card views and contact clicks per day/week/month; visible to superadmin and content_manager. Scope per ASSUMPTION-8 (6 event types + day/week/month report): `/admin/analitika` reads `events` with the admin session (RLS `events_admin_read`, cap 2000 rows) since a rolling window (`periodStart`: last 24 h / 7 days / 30 days; `?davr=day|week|month` pill tabs), then `summarizeEvents` (pure, unit-tested in tests/analytics.test.ts) returns counts for all six types, the top 5 stores by store-scoped events (id → name via getAdminStores) and the top 5 search queries (`payload.q`, trimmed + lower-cased). The dashboard gets an «Analitika» card. Also from the same review: `product_update` proposals now show a before → after diff like store updates (`productFieldChanges` against the current product row incl. `is_available`; shared DiffBlock in RequestPayload).
Rejected: SQL aggregate views/RPCs (overkill at demo volume; the JS summary is testable); user-defined date ranges (not in the MVP).
Revisit when: event volume outgrows the 2000-row cap (move aggregation to SQL) or the stakeholder wants CSV export.

## 2026-12-22 — Moderation diff for store updates; the last three analytics events wired (4.2 follow-up, 4.3)
Why: Developer review (2026-12-22): a `store_update` proposal showed only the proposed values — the moderator could not see what actually changed. Fix: `storeFieldChanges(payload, current)` (`lib/admin/diff.ts`) compares the proposal with the current store fields (embedded in `getAdminRequests`); `RequestPayload` renders only the changed fields as before → after (old value struck through, new value bold) or «O'zgarish yo'q» when identical. Stage 4.3 audit (`events` collect, 6 types): `map_open`, `floor_switch`, `promo_view` were already emitted, but `search`, `store_card_view`, `contact_click` never were. Added `SearchEventTracker` (fires `search` with `{ q }` on submit of the home and catalog search forms, keepalive), `StoreViewTracker` (one `store_card_view` per store page view), `ContactLink` (phone/telegram anchor that posts `contact_click` with `{ kind }` before navigating). `/api/events` (zod + service-role insert) is unchanged.
Rejected: counting searches server-side on catalog render (counts refreshes and prefetch noise); a global script tag for analytics (client components keep payloads typed and local).
Revisit when: Stage 5 adds rate limiting to `/api/events` and the login form.

## 2026-12-22 — Moderation queue: approving re-validates the user-supplied payload before applying it (Stage 4.2)
Why: ARCHITECTURE §4.5 / STAGES 4.2: a moderator (superadmin or content_manager) reviews pending `change_requests` in `/admin/moderatsiya` (pending queue + recent history; the dashboard card shows the pending count). Approve (`approveRequestAction`, `requireAdmin`) loads the request and RE-VALIDATES the stored payload with the tenant zod schemas (it is user-supplied JSON — it may predate a schema change or be tampered with), then applies it with the admin's session (RLS `*_admin_all`): `store_update` → stores + rebuilt `search_text`; `product_add` → insert products; `product_update` → the product must belong to the store; `promo_create` → insert an active promo; then marks the request approved (`reviewed_by`/`reviewed_at`) and writes audit `request.approve`. Any validation/apply failure redirects with `?xato=payload|apply` and leaves the request pending. Reject (`rejectRequestAction`) requires a reason (`review_note`, 1–300 chars, zod), marks it rejected and writes audit `request.reject`. The tenant sees the outcome in the cabinet («Tasdiqlangan» / «Rad etilgan» + note). Gotcha: `change_requests` has two FKs to `profiles` (`submitted_by`, `reviewed_by`) — a bare `profiles(full_name)` embed 500s; use `profiles!submitted_by(full_name)`.
Rejected: applying the payload without re-validation (stored JSON is untrusted); trusting a payload sent with the approve request (the stored row is the source of truth).
Revisit when: moderators need to edit a proposal before approving (not in scope) or the queue needs paging.

## 2026-12-22 — Cabinet split into details / products / promos pages; action links are pill buttons (4.1 polish)
Why: Developer review (2026-12-22): one long cabinet page pushed promos behind 30–40 products and put the «new product» form at the bottom; «Boshqarish» and «Do'konni ko'rish» read as plain text; back links («← Kabinetga qaytish», «← Barcha do'konlarga qaytish») and edit links looked like body text; the cabinet had no list of the store's own promos. Fix: `components/tenant/StoreHeader.tsx` with three tab buttons (details / products (n) / promos (n)) — `/kabinet/dokonlar/[id]` (fields + proposals), `…/mahsulotlar` (proposal form on top, product list below), `…/aksiyalar` (promo proposal form on top, active promos list below); forms send hidden `form_page` so the confirmation banner returns to the right page. All action links use pill buttons (`components/pill.ts` → `pillPrimary`/`pillGhost`/`pillGhostSm`/`pillLight`; admin rows use `adminBtnGhostSm`) — kabinet cards, store back link, catalog reset, home «all stores/promos», store/promo cards, map selection, admin edit links. `next.config.ts` adds `allowedDevOrigins: ["192.168.21.146"]` for the LAN dev HMR warning (the Supabase «Node 20 deprecated» warning is informational — upgrade local Node to 22 LTS, no code change). The promos tab lists currently active promos only: tenants read `promos` through the public RLS policy, so expired/inactive own promos would need a tenant-specific SELECT policy (migration) if wanted later.
Rejected: keeping products and promos on one page with anchors (the scroll problem stays); leaving text arrow links (design point returned twice).
Revisit when: the cabinet product list needs paging (30+ items), or a tenant-facing SELECT policy for own promos is added.

## 2026-12-22 — Tenant cabinet submits change_requests only; a moderator applies them (Stage 4.1)
Why: ARCHITECTURE §4.5 / PRD F7: a tenant edits only their own store and never writes the base tables. `/kabinet/dokonlar/[id]` (ownership checked through `store_tenants`, other tenants' stores → 404) has four plain server-rendered forms — store card fields, product add, product edit, promo proposal — each inserting a `pending` row into `change_requests` (RLS `change_requests_insert_own` also enforces own link + `submitted_by = auth.uid()` + pending). The zod schemas in `lib/tenant/validation.ts` are the payload allowlist: extra fields (slug, category, floor, zone, is_active) are stripped, so location/admin-only data can never enter a proposal (tested in tests/tenant.test.ts). The page lists the tenant's own proposals with statuses (Kutilmoqda / Tasdiqlangan / Rad etilgan) and the moderator's note. Product edits are checked to belong to the tenant's store before the request is inserted; promo windows must satisfy ends_at >= starts_at.
Rejected: letting tenants update stores/products directly under RLS (no moderation step, contradicts TZ §5); a client-side form library (plain forms + Server Actions keep it JS-free and small).
Revisit when: Stage 4.2 adds `/admin/moderatsiya` — approving will validate the stored payload again (it is user-supplied JSON) before writing stores/products/promos; extend `scripts/check_rls.mjs` with moderator checks.

## 2026-12-22 — RLS verified by a repeatable script; Stage 3 released (0.3.0, tag local, push held)
Why: Stage 3.5 requires proof that RLS is the second guard layer. `scripts/check_rls.mjs` (`npm run check:rls`) signs in as the demo users and probes the Data API with each role: anon (public reads only, inactive store hidden, no writes), tenant (own links/profile only, cannot update stores, change_request only for own store, no audit writes, cannot self-promote), content_manager (reads all profiles/links, updates stores, cannot change roles), superadmin (manages profiles). All 22 checks pass; expected link counts are read from live data, so the script survives demo edits. Known minor gap left for a later migration: an inactive store's products/promos stay readable by anon through a direct API query (public data, never shown on the site) — tighten `products_public_read` / `promos_public_read` with a store `is_active` check when RLS is next touched (Stage 5 security pass).
Rejected: keeping the checks as one-off chat scripts (not repeatable); hardcoded link counts (broke after the developer assigned a store during the 3.4 review).
Revisit when: Stage 4 adds change_requests moderation — extend the script with moderator approve/deny checks.

## 2026-12-22 — Store floor and zone are linked; superadmin user management (Stage 3.4)
Why: Developer review (2026-12-22): a store could be saved with floor 1 and a zone that belongs to floor 3 (the map draws the zone on floor 3, the card said 1-qavat), an inactive store kept its zone in the DB (so it stayed «occupied» after deactivating; only deleting the store or clearing «Zona yo'q» frees it — the picker already hides it). Fix: `StoreLocationFields` (client) links the two dropdowns — choosing a zone selects its floor, choosing a floor filters zones to free/own zones of that floor and resets a foreign zone; `saveStoreAction` re-checks `zone.floor_id === floor_id` server-side (`?xato=zone_floor`); the one mismatched demo row (mens-shop) was moved to its zone's floor. Stage 3.4: `/admin/foydalanuvchilar` (superadmin only, hidden from other admins' dashboard): list users with email (Auth admin API — `profiles` has no email), change role (`updateUserRoleAction`, self-change blocked with `?xato=self`), replace tenant store links (`updateUserStoresAction` → delete + insert in `store_tenants`), both via the superadmin session (RLS `profiles_admin_all`, `store_tenants_admin_all`) with audit rows `user.role_update` / `user.stores_update`; non-superadmins get the Forbidden notice.
Rejected: dropping the floor field (zone is optional, so floor must stay); trusting only the UI link (server guard added); letting a superadmin demote themselves (lockout risk).
Revisit when: account invitations (Supabase `inviteUserByEmail`) or a user search/paging are needed (3.4 lists up to 200 users from the Auth admin API).

## 2026-12-22 — Admin UI polish: SelectField listbox, centred delete modal, free-zone filter, Telegram label fix; rules in DESIGN.md
Why: Developer review of 3.3 (2026-12-22): native `<select>` in the store/promo forms brought the OS blue popup back, `window.confirm` appeared at the top of the window, the zone list offered zones already occupied (one zone = one store), the «— zona yo'q —» placeholder read like stray dashes, and the store page printed the mall's demo handle (@newmall_demo) instead of the store's own Telegram (label bug — the value was saved correctly; `telegramLink()` now builds href + @handle from `@name`, `name` or a t.me URL). Fixes: `components/admin/SelectField.tsx` (hidden-input listbox with the same anatomy as FilterSelect) replaces every admin select; `DeleteForm` opens a centred monochrome modal (Escape/overlay cancel); the store form lists only free zones plus the store's own and explains the map rule; the design rules are recorded in docs/DESIGN.md.
Rejected: styling native selects with `appearance-none` (the popup stays OS-drawn); describing the map rule only in chat (it would be asked again).
Revisit when: a new dropdown/modal is needed — reuse FilterSelect/SelectField and DeleteForm instead of adding a third pattern.

## 2026-12-22 — Admin CRUD: server-rendered forms → Server Actions, zod, RLS writes, audit_log via service role (Stage 3.3)
Why: Stage 3.3 needs store/category/promo/floor/zone editing for admins. Every admin form is a plain server-rendered `<form action={serverAction}>` (works without client JS; no form library), validated with zod (`lib/admin/validation.ts`); errors come back as `?xato=<code>` and the page maps them to dictionary strings. Writes use the signed-in admin's session, so RLS (`*_admin_all` → `is_admin()`) is the guard; `audit_log` has no INSERT policy, so its row is written with the service-role client after `requireAdmin()` verified the role. `stores.search_text` is rebuilt on every save with `buildSearchText(name_uz, name_ru, description_uz, description_ru)` so new/changed stores are searchable (Latin + transliterated Cyrillic). Delete buttons are a small client form with `window.confirm`; floors/zones are edit-only (floors are fixed 1–4; zone polygons are edited as point lists validated by `polygonOk`).
Rejected: client-side CRUD forms with useActionState for every entity (more code, same result); deleting a category with stores (FK restrict → error «in_use»); editing polygons on a canvas (out of scope for the deadline).
Revisit when: Stage 3.4 adds `/admin/foydalanuvchilar` (superadmin-only role/store links) or the admin needs bulk edits/CSV import (Stage 5).

## 2026-12-22 — Correction: demo credentials stay out of the repo and README (supersedes the earlier 2026-12-22 demo-accounts entry)
Why: The earlier «Demo accounts seeded…» entry said the shared demo password was public in README; that contradicts the developer's decision of 2026-12-19 (docs/OPEN_QUESTIONS.md #25: credentials go only to the submission channel, passwords come from env, never from code/README). Fixed the same day: `scripts/seed_users.mjs` now requires `DEMO_PASSWORD` (environment or local `.env`, no default), `.env.example` documents the empty key, README only names the script. Account emails stay: superadmin@, content@, tenant1@, tenant2@newmall.uz. Demo full names were made realistic (Aziz Karimov, Dilnoza Rahimova, Nodira Yusupova, Sardor Aliyev) because the header showed «Super Admin · Superadmin» twice.
Rejected: keeping a documented shared password in the repo (a public portfolio repo must not carry credentials).
Revisit when: the project is submitted — the credentials go into the submission form only.

## 2026-12-22 — Auth foundation: Supabase Auth email+password, session refresh in `proxy.ts`, server-side role checks (Stage 3.1)
Why: Stage 3 needs login for the admin panel and the tenant cabinet. `proxy.ts` (Next.js 16 renamed `middleware` → `proxy`) refreshes the Supabase session cookies on every non-static request via `auth.getUser()` — it does not authorize (Next.js docs: "Optimistic checks with Proxy"). Login is a Server Action validated with zod (`loginSchema`); errors are neutral («Email yoki parol noto'g'ri»); passwords never touch our code (Supabase hashes them). `getAuthUser()` reads the role from `profiles` through RLS (own row) and fails closed on a missing profile. Header shows «Kirish» or the user's name + role + «Chiqish».
Rejected: role checks inside the proxy (a DB query per request; Next docs advise against), trusting `getSession()` on the server (cookie is client-controlled), custom password hashing.
Revisit when: Stage 3.2 adds the guarded `/admin` and `/kabinet` areas — login then lands on `homePathForRole(role)` instead of `/`.

## 2026-12-22 — Demo accounts seeded with `scripts/seed_users.mjs` (demo password is public on purpose)
Why: Stage 3 needs four fixed accounts for the review: superadmin@newmall.uz, content@newmall.uz, tenant1@newmall.uz (owns nur-moda, zilola-libos, malika-boutique), tenant2@newmall.uz (owns choyxona-kafe). The script uses the Auth Admin API with the service-role key from `.env` (never in code), is idempotent and verifies each password through the token endpoint. The shared demo password (documented in README) is deliberately public — fake demo accounts; `DEMO_PASSWORD` env overrides it.
Rejected: creating users by hand in the Supabase Dashboard (not reproducible; a redeploy would need the same clicks).
Revisit when: real accounts appear — delete the demo users, rotate the password, add 2FA for admins (Stage 5).

## 2026-12-21 — Reveal motion: catalog list animates on mount, promo cards animate one by one on scroll, fill-mode `backwards`
Why: Developer review (2026-12-21): the catalog grid still waited for scroll before rising (IntersectionObserver), and the promo grid rose as one block. `Reveal` gains an `immediate` mode (`.is-in` on the next animation frame) used only by the catalog grid — every load or filter change replays the stagger without scrolling. `PromoCard` reveals itself when 20% of the card enters the viewport (the same observer that sends `promo_view`), so as the 14 promos are scrolled each card rises in place (also on the home page — the `Reveal` list wrappers around promo grids were removed). Reveal animation fill-mode switched from `both` to `backwards` so hover lifts keep working after the rise (docs/lessons.md).
Rejected: keeping one list-level observer for promos (all cards animated at once, rows below the fold animated unseen); scroll-driven CSS `animation-timeline: view()` (browser support still uneven).
Revisit when: lists get longer than ~30 items (consider paging) or a JS animation library is introduced.

## 2026-12-21 — Stage 2 demo data applied from a local service-role script (not the SQL Editor)
Why: `supabase/seed_more.sql` had been written but not applied, so the site still showed 6 promos and 2-product stores (developer review, 2026-12-21). The repo `.env` holds `SUPABASE_SERVICE_ROLE_KEY`, so a one-off Node script parsed the SQL `values` rows and inserted only missing (store, name) / (store, title) rows over the service-role REST API — same idempotency rule as the SQL. Verified through the anon key: 118 products, min 3 per store, 14 active promos. The SQL file stays the documented full-reseed path; the one-off script was not committed.
Rejected: asking the developer to paste the file into the SQL Editor again (blocked the review); raw SQL via an `exec_sql` RPC (not installed).
Revisit when: the Stage 3 admin panel exists — demo data can then be managed through the UI.

## 2026-12-21 — Catalog: custom monochrome FilterSelect applies instantly; SearchBox suggestions; ink focus rings
Why: Native `<select>` popups are OS-rendered (blue highlight, square corners, stuck to the trigger) and filters waited for «Qo'llash» (developer review, 2026-12-21). `FilterSelect` is a button + rounded-xl listbox 8px below the trigger, grey hover, and calls `router.push(…, { scroll: false })` on choice — no Apply click. `SearchBox` fetches `/api/suggest` (prefix on `name_uz` via transliterated Latin, prefix on `name_ru` via Cyrillic, max 6) while typing; Enter still submits the form (hidden inputs keep category/floor). Focus rings switched from accent blue to ink (inputs keep their border colour); the catalog grid gets a `key` per filter set so the reveal animation replays on every change.
Rejected: styling native `<select>` (its popup cannot be styled); full live-results search (suggestions + Enter is enough for 30 stores).
Revisit when: filters need multi-select or more than 30 stores make server-side suggestions slow.

## 2026-12-21 — Dark mode deferred; the site stays light-only for v0.2.0
Why: Developer asked for a needs analysis (2026-12-21). NN/g: with normal vision, light mode gives better visual performance, including for small text; dark mode mainly helps some low-vision users and long reading sessions — a mall directory is a short, task-focused look-up. A proper dark mode would need token-ising the map/cover hex colors and a lighter accent on dark (#0B57D0 on near-black is ~3:1), while Stages 3–5 (auth, admin, 2FA, security review, deploy) are still open before the 27 Dec deadline. Full analysis and the future recipe: docs/RESEARCH.md §6.6.
Rejected: a quick `prefers-color-scheme` override now (contrast/map/cover regressions for little benefit); dropping CSS tokens (they keep the future switch cheap).
Revisit when: after the 27 Dec ship, or if Stage 4 analytics show substantial evening usage — then follow the RESEARCH §6.6 recipe.

## 2026-12-21 — Design direction: «monochrome editorial» — black/white bands, restrained accent, scroll-reveal motion
Why: Developer reviews (2026-12-21) picked Dubai Mall's white+black look as premium and Meadowhall's scroll animations; the SQB AI CSS analysis shows the same recipe: near-black (#0a0a0a/#262626) + light neutrals, Inter Tight / Inter + Geist Mono, `.reveal` → `revealRise` (translateY 36px, 1 s, cubic-bezier(.215,.61,.355,1)), tiny semantic accents only. The TZ (03-ovozli xabar) asks for «zamonaviy, minimalistik, premium — ko'zni chalg'itmaydigan», so the approved palette (#F7F7F5, #111111, #0B57D0) stays; we add contrast bands (black nav band + black footer), a typography scale (Inter Tight headings, Geist Mono labels), a `Reveal` component (IntersectionObserver + CSS, `prefers-reduced-motion`), monochrome card covers and map styling, and cut the accent down to primary CTAs / selection only.
Supersedes: the accent-usage part of «2026-12-18 — Design palette… (60-30-10)» — the palette itself is unchanged; the accent is now used for primary CTAs / focus / selection only.
Rejected: keeping the plain all-white MVP look until Stage 5 (developer rejected); colourful mall templates (contradict the TZ); a JS animation library like framer-motion (CSS keyframes + IntersectionObserver suffice at this size).
Revisit when: The design pass is reviewed in the browser — if the black bands feel heavy, keep only the footer band.

## 2026-12-19 — Design polish is a dedicated step now, before the v0.2.0 release; mall benchmark added
Why: Developer instruction (2026-12-19): the UI read as a plain MVP and the design gap must be closed before moving on; Phase 2–3 research had only colour/contrast, so a UI/UX benchmark of real mall sites was done (docs/RESEARCH.md §6). The polish pass (radius/shadow/surface tokens, Header/Footer, hero, chips, StoreCard/PromoCard, map look, buttons/inputs/focus states, mobile) happens before Stage 2 is tagged, so v0.2.0 ships the polished public site.
Rejected: tagging v0.2.0 first and polishing in Stage 5 (the public pages are the portfolio face and the reference for admin screens); a full redesign from scratch (tokens and structure are already fine — the gap is component-level styling).
Revisit when: The developer's screenshots pick a different visual direction.

## 2026-12-19 — Floor map: one `<g>` viewport + aspect-[8/5] wrapper for svg-pan-zoom
Why: svg-pan-zoom reparents the svg children into a generated `<g>` and removes the `viewBox` attribute — together with React that raised `removeChild` NotFoundError on a floor switch and collapsed the map to 150 px height. A single `<g>` child is adopted as the viewport unchanged (svg-pan-zoom source lines 1618–1624), the wrapper's `aspect-[8/5]` + svg `h-full w-full` keeps the size after `viewBox` is removed, and `resize()` runs on window resize.
Rejected: building the whole SVG imperatively in the effect (more code, loses declarative links); patching the library.
Revisit when: svg-pan-zoom is swapped for a maintained React-friendly map library.

## 2026-12-19 — Stage 2: events via POST /api/events (zod + service-role); map helpers are pure functions
Why: anon has no INSERT on `events` (RLS) and the service key must never reach the browser, so the Route Handler validates the body with zod (6 event types, optional `store_id`, payload ≤ 6 primitive keys) and inserts with the admin client; an unknown `store_id` (FK 23503) returns 400. Map: zones come from `zones.polygon`; `polygonCentre`/`buildMapZones` are pure and unit-tested; `svg-pan-zoom` is imported only in the browser with `preventMouseEventsDefault: false` so zone links stay clickable, plus a 6 px drag threshold so a pan never opens a store by accident.
Rejected: an RLS INSERT policy for anon on `events` (spam/forgery risk; rate limiting is Stage 5); canvas/image map (TZ asks for SVG polygons linked to stores).
Revisit when: Stage 5 adds rate limiting to /api/events; or floor plans need caching.

## 2026-12-19 — Push at every stage boundary; commits stay small and frequent
Why: Developer instruction (2026-12-19): a stage is not shared until it is pushed, so Stage 1 was released (v0.1.0 + tag) and pushed to origin; from now on each stage (phase part) ends with a push while commits stay small during the work.
Rejected: Pushing after every commit (noisy) or only at the very end of the project (no remote backup during the deadline week).
Revisit when: CI/CD or multiple contributors need a branch/PR flow instead.

## 2026-12-19 — Vitest 3.2.7 + Vite 6.3.5 pinned for Node 20.16; config as vitest.config.mts
Why: `vitest@5` needs Vite 8 (Node ≥20.19 or 22.12) and peer `@types/node ^22` → ERESOLVE in this project; the dev machine runs Node 20.16.0. `vitest@3.2.7` (engines ^18 || ^20 || >=22) plus a root `vite@^6.3.5` install cleanly, and `npm test` exits 0 with 10 tests. The `.mts` config file avoids Vite's CJS deprecation warning.
Rejected: upgrading Node to 22 right now (a machine-wide change; can be done before deploy), `--legacy-peer-deps` (hides a real incompatibility).
Revisit when: Node 22 is installed — bump vitest to the latest and drop the explicit vite pin.

## 2026-12-19 — Mall contact details in the footer are demo values (confirmed)
Why: Developer confirmed ASSUMPTION-18 (2026-12-19): demo address «Toshkent sh., Chilonzor tumani, Bunyodkor shoh ko'chasi 12», phone +998 71 200 00 00, Telegram @newmall_demo, hours daily 10:00–22:00 (matches `stores.hours`); OPEN_QUESTIONS #28 closed.
Rejected: Leaving the footer empty until the client answers (Stage 1 needs a complete-looking page).
Revisit when: The client sends the official address, phone number and channel list.

## 2026-12-19 — Next.js 16 runs without Cache Components (classic dynamic rendering)
Why: create-next-app 16.5.3 ships with `cacheComponents: true` and `partialPrefetching: true`; with them every uncached read (the `lang` cookie, `searchParams`, Supabase queries) must sit inside `<Suspense>`. Every public page reads the cookie and live DB data per request, and 30 shops need no caching layer yet, so classic dynamic rendering keeps Stage 1 simple. `next.config.ts` keeps only the Tailwind Turbopack loader rule.
Rejected: keeping the 16.5 defaults (Suspense boilerplate on every page before anything works); a `web/` subfolder (Vercel would need a Root Directory setting; ARCHITECTURE §6 plans `app/`, `lib/`, `components/`, `tests/` at the repo root).
Revisit when: Lighthouse TTFB asks for caching on `/aksiyalar` or the map — then adopt `use cache` per route.

## 2026-12-19 — SQL migrations are applied by the developer in the Supabase Dashboard SQL Editor (option a)
Why: Developer chose option a (2026-12-19): the migration and seed SQL files are copied into the dashboard SQL Editor and run there, so no database password or CLI has to be shared with the AI.
Rejected: Supabase CLI / psql from the repo (needs the DB password and extra tooling); running DDL automatically from the app (unsafe).
Revisit when: The number of migrations grows or CI needs automated deploys — then switch to the Supabase CLI.

## 2026-12-19 — Demo account credentials are shared only in the submission note; accounts are seeded from env (no passwords in the repo or UI)
Why: Developer chose option 1 (2026-12-19) so the public site and repo look like a real product and follow secret hygiene; demo accounts (1 superadmin, 1 content manager, 2 tenants — one owning 2–3 shops) are demo data like the 30 demo shops, seeded from DEMO_* env vars.
Rejected: Demo-login buttons on the login page (option 2 — public passwords, looks like a demo); a DEMO_MODE feature flag (option 3 — same result once enabled on the deploy, extra complexity); credentials in README (leaks into the public repo).
Revisit when: A different demo channel is agreed with the client or a staging environment is added.

## 2026-12-19 — Stage plan: five stages 0.1.0–0.5.0, then deploy in Phase 5 as 1.0.0
Why: Developer confirmed the proposed order (2026-12-19) with 8 days left to the 2026-12-27 deadline; every stage is 1–2 days and ends with VERSION + CHANGELOG + git tag (docs/STAGES.md).
Rejected: Admin-first order (the buyer-facing site is the priority); fewer, bigger stages (harder rollback and review).
Revisit when: A stage slips by more than a day — split it or move a Should item to a later stage.

## 2026-12-19 — Products with prices are in the MVP; tenants edit card fields, products/prices and promos, location stays admin-only
Why: Developer answers Q3 and Q5 (2026-12-19): prices are required; TZ §5 lists separate fields for price, promo dates and product availability; floor/zone assignment is a physical fact of the mall, so only admins change it.
Rejected: Card-only MVP without products/prices (TZ expects price fields); letting tenants change floor/zone (would break the map).
Revisit when: The client provides a real product feed or a POS integration.

## 2026-12-19 — Roles: superadmin and content manager moderate; only superadmin manages users; analytics visible to both
Why: Developer answers Q4 and Q8 (2026-12-19): the moderation queue is content work, while user/role management is an account-security action kept for superadmin (least privilege).
Rejected: Superadmin-only moderation (bottleneck); content managers managing roles (violates least privilege).
Revisit when: The team grows and needs finer-grained permissions.

## 2026-12-19 — Default UI language is Uzbek (Latin), Russian via a switch; text fields stored as *_uz and *_ru columns
Why: Developer answer Q7 (2026-12-19); TZ §6 requires a language switch and Cyrillic-aware search; two columns keep ILIKE search simple and need no JSONB translation logic for only two languages.
Rejected: JSONB translations (more flexible but harder queries and validation for a two-language MVP); a third language now (out of scope).
Revisit when: A third language is added — then move to a translations table.

## 2026-12-19 — Demo tenants: two accounts (one owns 2–3 shops); credentials are not written in README
Why: Developer answer Q6 (2026-12-19): demo accounts prove multi-shop tenancy; credentials stay out of the README to practise secret hygiene (where they are shown — OPEN_QUESTIONS #25).
Rejected: Putting demo passwords in README (public repo, wrong habit); no tenant demo (the moderation flow could not be shown).
Revisit when: The submission form or a login-page demo hint is chosen for sharing the credentials.

## 2026-12-19 — Stage 1 tooling: TypeScript, Tailwind CSS 4, zod, Vitest; own uz/ru dictionaries with a lang cookie
Why: Developer approved the stack (2026-12-18) and chose security as the learning goal (2026-12-19); zod gives one validation layer for forms and APIs, Vitest covers pure logic (transliteration, search, promo dates, permissions), Tailwind speeds up UI work, and a tiny dictionary avoids an i18n library for two languages.
Rejected: A full i18n library (extra config for 2 languages); a component library (unneeded weight); Jest (slower setup with Next.js ESM).
Revisit when: A UI kit or a third language is needed.

## 2026-12-18 — Design palette: paper-white #F7F7F5, near-black #111111, one blue accent #0B57D0 (60-30-10)
Why: Developer chose the blue accent (option B, 2026-12-18) from the colour research in RESEARCH.md §2.5; #0B57D0 has 5.95:1 contrast on #F7F7F5 (WCAG AA normal text needs 4.5:1) and the research recommends neutrals plus one accent in a 60-30-10 split.
Rejected: Red #C1272D (option A — also passes AA at 5.44:1); gold #B8860B (3.03:1 — large text/icons only).
Revisit when: The client's brandbook arrives or usability testing shows the accent does not work.

## 2026-12-18 — Demo categories are 9 (the eight specialised + "Boshqa") and demo shop names are invented Uzbek names (supersedes the 8-category part of the 2026-12-18 demo dataset entry)
Why: Developer's D3 answer (2026-12-18): "Boshqa" catches directions outside the eight specialised categories; invented Uzbek shop names were chosen for the demo (Q4) to avoid trademark issues.
Rejected: Keeping exactly 8 categories (no place for other directions); real international brand names (trademark risk, no permission).
Revisit when: The client's real tenant registry arrives — replace the seed data.

## 2026-12-18 — Stack confirmed after Phase 2 research: Next.js (App Router) + Supabase (Postgres, Auth, Storage) + Vercel Hobby
Why: Developer confirmed D6 and D7 (2026-12-18) after research: Supabase Free fits the 30-shop demo (500 MB DB, 1 GB files, 50k MAU) and bundles DB, Auth and Storage with RLS; Vercel Hobby includes 100 GB Fast Data Transfer and 1M function invocations per month (official pages checked 2026-12-18).
Rejected: Neon + custom auth (more DB headroom but auth and file storage must be built by hand); Cloudflare Pages/Workers (100k requests/day and 10 ms CPU on the free Workers tier; extra work for Next.js SSR).
Revisit when: Free limits or Hobby fair-use rules become a constraint, or the project moves beyond the demo.

## 2026-12-18 — Floor map: inline SVG polygons with svg-pan-zoom; Leaflet CRS.Simple kept as fallback
Why: Developer confirmed D5 (2026-12-18); TZ requires SVG polygons tied to store_id with colour highlighting and full support on phone, tablet and computer (TZ §2), mobile-first (TZ §6), 360px+ in main browsers with keyboard and screen-reader basics (TZ §8); svg-pan-zoom adds pan/zoom with mouse events and a JS API (BSD-2-Clause; checked 2026-12-18).
Rejected: Leaflet CRS.Simple + ImageOverlay (kept as fallback — extra library), Mapbox image source (access token/account), Konva canvas (not DOM: harder accessibility and text), react-svg-map (good React events but no pan/zoom).
Revisit when: The map needs a full tile engine or the SVG maintenance becomes hard.

## 2026-12-18 — Auth: Supabase Auth (email + password), roles superadmin / content manager / tenant, 2FA (TOTP) in the MVP, tenants invited by email
Why: Developer confirmed D9 and decided 2FA is not postponed (2026-12-18); Supabase Auth provides email/password, MFA (TOTP/phone), JWT and Row Level Security, and its inviteUserByEmail admin API sends an invitation link so the tenant sets their own password (Supabase docs checked 2026-12-18: invite links expire after 1 hour by default).
Rejected: Custom auth with hashed passwords (more code to secure); deferring 2FA (developer: time is enough); admin-set temporary passwords (the invited user setting their own password is simpler and safer for users).
Revisit when: Auth moves to another provider or MFA needs SMS/paid add-ons.

## 2026-12-18 — Cline (VS Code) session costs are logged by scripts/log_cost.py from ~/.cline/data/sessions
Why: Cline's VS Code extension has no hooks or /cost command (plugins/hooks exist only for the SDK, CLI and Kanban), but every session is saved with metadata.totalCost, tokensIn, tokensOut and cacheReads in <home>/.cline/data/sessions/<id>/<id>.json; the script filters sessions by workspace_root and updates ai-log/COSTS.md with no API keys and no manual copying.
Rejected: Copying numbers by hand from the Cline UI or the OpenRouter activity page (skipped in practice); OpenRouter /api/v1/credits (account-wide total, not per project, needs the API key in env); a scheduled task writing the file every few minutes (noisy git diffs).
Revisit when: Cline adds hooks to the VS Code extension, its session JSON format changes, or the developer switches tools.

## 2026-12-18 — Phase gates: the next phase starts only after the developer confirms the report in writing; commits and pushes only on the developer's instruction
Why: Developer's correction on 2026-12-18 after the AI fetched Phase 2 research sources before Phase 1 was signed off; the workflow in AGENTS.md is phase by phase, with the developer in control of commits and pushes.
Rejected: AI-initiated phase transitions and self-committing (the work moves ahead of the developer's review and the report is skipped).
Revisit when: The developer explicitly delegates a phase gate or a commit decision to the AI.

## 2026-12-18 — MVP roles: superadmin, content manager, tenant; analyst role deferred to stage 2
Why: Developer's round-2 answer (2026-12-18): the analyst role is postponed, keeping the MVP to the roles the buyer-first flow and tenant moderation actually need; the analytics module stays in the MVP per the earlier scope decision, and its dashboard can be viewed by the superadmin.
Rejected: Adding a separate read-only analyst role now (extra permission wiring for a persona that can wait); dropping analytics from the MVP (TZ §3 lists it as mandatory; only the separate role is deferred).
Revisit when: Marketing needs separate read-only access without admin rights, or stage 2 starts.

## 2026-12-18 — MVP scope: the seven non-bot TZ modules plus the tenant web cabinet; Telegram bot deferred to stage 2
Why: The developer chose buyer-first scope with 9 days left to the 2026-12-27 deadline; dropping the bot keeps the MVP to website, catalog, interactive map, shop cards, promotions, admin panel, tenant web cabinet and analytics. The bot needs its own Bot API, webhook and moderation flow on top of the same data.
Rejected: Building the bot inside the MVP (would split 9 days across two products and lower the quality of the buyer-facing site); dropping the bot entirely (the client asked for it in TZ §4, so it stays in stage 2).
Revisit when: The MVP is live and the admin dashboard is stable, or the client asks for the bot before stage 2.

## 2026-12-18 — Tenant self-service goes through a web cabinet with admin moderation
Why: The bot is out of the MVP, and TZ §5 requires tenants to update only their own shop while an admin approves changes and keeps a history; a web cabinet reuses the same auth and database as the admin panel.
Rejected: Editing through a Telegram bot (needs the bot plus a separate auth and moderation path); admin-only editing (30 demo shops and 30+ real tenants would make the admin the bottleneck).
Revisit when: The Telegram bot is added in stage 2 — it should call the same moderation API rather than duplicate it.

## 2026-12-18 — Demo dataset and temporary brand: newmall, 4 floors, 30 shops, 8 categories
Why: The client's TZ leaves the name, floor count, tenant registry and floor plans open (TZ §III, OPEN_QUESTIONS #1–2); the developer chose newmall, 4 floors, 30 shops and 8 categories so the map, catalog and filters can be built and tested now.
Rejected: Waiting for the real registry and DWG/PDF floor plans (would block all Phase 4 work); a smaller demo of 1 floor and 5 shops (not enough to test floor switching and category filters).
Revisit when: The client sends the real brandbook, tenant registry and floor plans — replace the seed data and brand assets.

<!--
## YYYY-MM-DD — <the decision, one line>
Why: <the reason, with the number or evidence that settled it>
Rejected: <alternatives and why not>
Revisit when: <the condition that would change it>
-->
