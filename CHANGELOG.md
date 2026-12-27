# Changelog

Notable changes to this project. Newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: [SemVer](https://semver.org/).

<!--
Every release (end of a stage) gets one entry. The version in parentheses equals the VERSION file.

## YYYY-MM-DD — Short description (X.Y.Z)
Source: <who asked>, <date> (<their words or the reason>)

### Added
- One item per bullet; the first line stands alone.
### Changed
### Fixed
### Removed

Then: git tag -a vX.Y.Z -m "Short description" && git push --tags
-->

## 2026-12-27 — 2FA page: reset hint, «Ochish» generator link, pending-2FA header (1.0.2)
Source: developer review of the live /2fa on all demo accounts, 2026-12-27 (no QR/secret visible; CHIQISH before 2FA was finished; the generator link looked bad; new devices also saw no QR)

### Added
- `/2fa` enrol card: a small «Ochish» link under the secret key opens the browser TOTP generator with the key already filled — `https://totp.danhersam.com/#<secret>` (the URL fragment stays in the browser; the generator has no storage of its own — checked in its app.js).
- Header: an admin session with password only (aal1, 2FA pending) shows a «2FA ni yakunlash» link to `/2fa` plus «Chiqish»; the name · role and the «Boshqaruv» link appear only after aal2 (`adminNeedsTwoFactor`).

### Fixed
- `/2fa` challenge hint (small secondary line) explains how a lost authenticator is recovered: `node scripts/reset_mfa.mjs <email>` clears the factors and the next login shows a fresh QR + secret. The missing QR was the verified-factor state, not the build: after the local enrolment test (08:45–08:46) superadmin still had a verified factor, so every device (phones, PC) went straight to challenge mode; `reset_mfa` was run for all four demo accounts (Admin API shows 0 factors).
- `/2fa` texts shortened and re-laid out: the enrol hint is one sentence, the generator link is a short underlined «Ochish» inside a muted helper line (terminal command shown as an inline code chip), and the reset hint moved out of the main hint.

### Changed
- README, SUBMISSION: the «Ochish» link, how to store the key (the generator keeps nothing — keep the tab, bookmark the link or save the key, e.g. Telegram Saved Messages), how to read `/2fa` («Kodni kiriting» without a QR = verified factor exists → `reset_mfa`), and the pending-2FA header note.
- VERSION 1.0.2, tag `v1.0.2`.

## 2026-12-26 — Deploy fix: framework pinned in vercel.json, the site is live (1.0.1)
Source: Vercel build log, 2026-12-26 (STATIC_BUILD_NO_OUT_DIR — the project was built with the static preset)

### Fixed
- Vercel production builds failed with `[STATIC_BUILD_NO_OUT_DIR] No Output Directory named "dist" found after the Build completed` — the project was built as a static ("Other") preset while Next.js writes `.next`; changing the Framework Preset in the dashboard did not reach the build → `vercel.json` now pins `{"framework": "nextjs"}`; the push deployment completed at 20:40 and `GET /health` answers 200 `{"status":"ok","version":"1.0.1"}`.

### Changed
- README, `docs/DEPLOY.md`, `docs/decisions.md`: live URL confirmed — https://mall-portal-lake.vercel.app (the `*-git-main-newmall.vercel.app` branch URL stays behind Vercel Authentication — normal Standard Protection; the production domain is public).
- VERSION 1.0.1, tag `v1.0.1`.

## 2026-12-26 — Phase 5 Ship: health endpoint, deploy guide, live URL (1.0.0)
Source: developer, 2026-12-26 (push + Phase 5 Ship request)

### Added
- `GET /health` — 200 `{ "status": "ok", "version": "<VERSION>" }` (Node runtime, `Cache-Control: no-store`); the `VERSION` file is traced into the route bundle via `outputFileTracingIncludes` in `next.config.ts`; `tests/health.test.ts` (142 → 143 tests).
- `docs/DEPLOY.md` — hosting, env vars (who needs what), from-scratch Supabase + Vercel steps, post-deploy checks and rollback (Vercel Promote to Production / `vercel rollback`, `git revert`, database backup notes), plus the current deploy status.

### Changed
- README: live URL (https://mall-portal-lake.vercel.app), deploy section, status line, tests count; `package.json` version synced to 1.0.0.
- VERSION 1.0.0, annotated tag `v1.0.0`.

## 2026-12-26 — Stage 6: media, map redesign, links/QR, map search and home page (0.6.0)
Source: Stage 6 plan (docs/STAGES.md 6.1–6.9; design plans docs/DESIGN_6.6.md, DESIGN_6.7.md, DESIGN_6.8.md)

### Added
- Media (6.1): Supabase Storage `media` bucket (public read; admin all; tenant only own store folder) with Storage RLS, `lib/media.ts` (mime/size/URL whitelist) + tests, `products.image_url` migration, `next/image` remotePatterns, store covers with gradient fallback, seed images in `public/images/`, Storage checks in `check:rls`.
- Admin and tenant image flows (6.2–6.3): store cover, promo image and product image upload in admin (audit, CSV import `image_url`); tenant uploads go through `change_requests` (zod allowlist, URL whitelist) and are applied on moderation approval.
- Map data (6.4): `floor_features` table + RLS + seed; floor plan redrawn on one 800×500 grid; `lib/map.ts` helpers + tests.
- Map UI redesign (6.5): contrast slab + wall, corridor/atrium fills, feature blocks with inline icons and DB labels, store zones with clipped photos and category accent, selected store (ink fill, auto-focus, card), legend, quick-pick chips.
- Links, access filter and QR (6.6): «Xaritada ko'rish» on the store page and catalog card; access-point filter (Kirish / Lift / Eskalator / Zinapoya; floor 1 defaults to the entrance, floors 2–4 to the lift; route starts at the nearest feature of that kind); `/qr` demo page with 9 QR SVGs (`public/qr/`, `scripts/gen_qr.mjs`); `?qr=` opens the map at that floor/point with the «Siz shu yerdasiz» ring and a `qr` field in the `map_open` event.
- Map search (6.7): `/xarita` search form + category filter; matches store name (Latin/Cyrillic), product names and a keyword→category dictionary («tufli» → shoe stores); results are live while typing (index loaded once, ranked in the browser); result links open the store on its floor with the route; «Tozalash».
- Home page (6.8): hero photo (2000×1125) + mobile crop (900×1125) + short background video (desktop only, `prefers-reduced-motion` aware), popular search chips, visit strip (open/closed by Tashkent time, hours, address, phone, map link), category cards with store counts, six daily store cards, six new i18n keys (uz/ru).
- Amenity features (6.8 addendum): `playground` (floor 3, «O'yin maydoni») and `lounge` (floor 4, «Dam olish zonasi») fill the open 8th slot on floors 3–4 (`20261226000001_amenity_features.sql`; `FEATURE_KINDS` 8→10, two `FeatureIcon` glyphs, test).
- Docs: design plans `docs/DESIGN_6.6.md`, `docs/DESIGN_6.7.md`, `docs/DESIGN_6.8.md`; homepage benchmark in `docs/RESEARCH.md` §8; README screenshots in `docs/screenshots/`.

### Changed
- `lib/queries.ts`: `getHomeCategories` (category + active store count), `getMapSearchIndex` (all active stores + product names), floor zones/features fetched in one request via the floor embed (6.9).
- `FilterSelect` gained a controlled `onChange` mode (map category filter); `SearchBox` renders its own monochrome clear button and hides the native blue `::-webkit-search-cancel-button`; the hero form now sets dark text and caret on the white pill and a white focus ring.
- `StoreCard` with `eager` renders `is-in` from the server and sets `fetchPriority="high"`; the catalog uses it for the first card only (6.9 LCP).
- Hero video mounts only on desktop viewports with motion allowed (`HeroVideo`, 6.9); map zone photos are served as 256w optimizer thumbnails (a floor's images drop from ~1.7 MB to ~80 KB).
- `next.config.ts`: `allowedDevOrigins` updated to the current LAN IP (phone testing hydrates only when the dev origin is listed).
- Tests 101 → 142; `check:rls` 32 → 39 checks.

### Fixed
- Floor switching no longer carries the resolved default `?access=lift` to floor 1 — each floor keeps its own default.
- Escalator / right-stairs routes no longer run under the lift block (route steps out to lane x = 700).
- Map search results appeared only on submit — now live while typing, and result links keep `&q=&category=`.
- Home hero: typed text and caret were white on the white pill; the native search clear «×» was blue.
- Map layout polish migrations `20261225000003`–`20261225000006` (atrium gap, centred service blocks, entrance aisle).

### Removed
- `exit` and `info` feature kinds dropped from the map data and icons (6.5 review).
- Hero bottom fade added after the 6.8 review, then removed on developer feedback (hero restored to its previous state).

## 2026-12-24 — Stage 5: 2FA, rate limiting, CSV import, Lighthouse pass and security review (0.5.0)
Source: Stage 5 plan (docs/STAGES.md 5.1–5.6)

### Added
- Admin 2FA (TOTP via Supabase MFA): `/2fa` enrolment/verify page (QR + secret, works with Ente Auth, Aegis, 2FAS…), `lib/auth/mfa.ts`; the `/admin` layout and `requireAdmin`/`requireSuperadmin` now require an aal2 session; demo helpers `scripts/totp.mjs` and `scripts/reset_mfa.mjs`.
- Rate limiting with a Postgres counter (`rate_limits` + atomic `hit_rate_limit()`, in-memory fallback): `POST /api/events` 30/min/IP, login 10/10 min per IP+email, `/api/suggest` 60/min/IP; friendly «juda ko'p urinish» message with a retry hint.
- CSV import at `/admin/import`: stores and products from a CSV file (own RFC 4180 parser, every row validated before any write, upsert by slug / store+name), 256 KB / 200 rows limits, audit entries, sample files in `supabase/import_samples/`.
- Baseline security headers in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `X-Powered-By` off); `POST /api/events` rejects bodies over 2 KB with 413.
- `docs/SECURITY_REVIEW.md`: Stage 5.5 independent review (scope, evidence, findings F1–F4, accepted risks).

### Changed
- Public RLS tightened: `supabase/migrations/20261224000001_active_store_content_rls.sql`; `npm run check:rls` now runs 32 checks (inactive-store product/promo probe).
- Performance and accessibility (Lighthouse 12.6.1, mobile): `Reveal` gained an `eager` mode for above-the-fold heroes, footer contrast raised, `FilterSelect` label-in-name, skip link + `<main id="main">`; results: Performance 90–93, Accessibility 100, Best-practices 100, SEO 100 on `/`, `/dokonlar`, `/dokonlar/nur-moda`, `/xarita`, `/aksiyalar`.
- Docs corrected: `@supabase/ssr@0.12.7` session cookies are JS-readable (`httpOnly: false`) by library design — comments and ARCHITECTURE §5 no longer claim httpOnly.

### Fixed
- Inactive store's products and active promos were readable by anon through a direct Data API query; both public policies now require the parent store to be `is_active` (found and fixed in the Stage 5.5 review).
- Rate-limit counters no longer reset with serverless instances (durable Postgres store instead of memory only).

## 2026-12-22 — Stage 4: tenant cabinet, moderation, analytics and email invitations (0.4.0)
Source: developer, 2026-12-22 (stage 4 reviewed step by step; release 0.4.0; push held for the developer), plus the browser review of 2026-12-23 (five issues + analytics depth)

### Added
- Tenant cabinet (`/kabinet/dokonlar/[id]`): store card fields, products (add/edit) and promo proposals — every change becomes a `change_requests` row (`pending`) validated by zod allowlists (`lib/tenant/validation.ts`); tenants see the proposal status and the admin's rejection note; only currently active promos are listed (public RLS).
- Moderation (`/admin/moderatsiya`): approve re-validates the stored payload with the tenant schemas and applies it to `stores` / `products` / `promos`; reject requires a reason (`review_note`); `request.approve` / `request.reject` audit rows; the dashboard card shows the pending count.
- Moderation diff: `store_update` and `product_update` proposals show only the changed fields as «eski → yangi» (old value struck through), and a product edit names the product being edited («Mahsulot: …»).
- Analytics: all six events are now emitted from the UI (`search`, `store_card_view`, `contact_click` added; `promo_view`, `map_open`, `floor_switch` already existed); `/admin/analitika` — rolling 24 h / 7 d / 30 d reports (`?davr=`) with per-type counts, top-5 stores and top-5 search queries, visible to superadmin and content_manager (`lib/admin/analytics.ts`, 6 tests).
- Email invitations (ARCHITECTURE §4.4, OPEN_QUESTIONS #23): superadmin invites a new account from `/admin/foydalanuvchilar` (email + full name + role) → `inviteUserByEmail` via the server-only service-role client; the invitee sets their own password on `/parol` (`SetPasswordForm`; the browser client picks up the invite session tokens) and lands on `/kabinet` or `/admin`; pending invitations show a «Taklif yuborilgan» badge (`getAdminUsers`); audit `user.invite`; friendly errors for a taken email, a bad address and the built-in email rate limit (`inviteErrorCode`).
- Shared UI: `components/pill.ts` action pills, `RequestPayload` diff blocks, `SetPasswordForm`; tests: `tests/tenant.test.ts`, `tests/analytics.test.ts` and the invite schema + error mapping in `tests/admin.test.ts` → 68 tests.
- Review 2026-12-23 — `/admin/foydalanuvchilar` split into two sections: invite form + **invitation history** (pending «Kutilmoqda» / accepted «Qabul qilingan», name, email, role, date) and the **current users** list, always ordered superadmin → content managers → tenants (alphabetical inside a role; `lib/admin/users.ts`, tested).
- Review 2026-12-23 — password fields get a show/hide eye toggle (`components/PasswordField.tsx`, monochrome, `aria-pressed`) on `/login` and both `/parol` fields; `/parol` shows which account (email) the new password is for.
- Review 2026-12-23 — analytics depth on `/admin/analitika`: activity chart (24 hourly bars for the day, 7 / 30 daily bars for week / month), proportional bars for top stores, top queries and floors, event-type share bar + legend with percentages, «Aloqa konversiyasi» card (`contact_click ÷ store_card_view`), «Jami voqealar» card (`activitySeries`, `typeShares`, `contactRate`, `summarizeFloors` in `lib/admin/analytics.ts`; 15 analytics tests).

### Changed
- Docs: decisions, lessons and LEARNING entries for moderation, analytics, the invite flow and the Supabase built-in email limits; `docs/DESIGN.md` keeps the no-native-select, centred-modal and pill-links rules, and now records the eye-toggle + `noValidate` rules.
- Review 2026-12-23 — `/parol` no longer relies on `detectSessionInUrl`: it parses the invite fragment itself (`lib/auth/invite.ts`) and applies the session with `setSession`; the form only unlocks after valid tokens (reload flag in `sessionStorage`), and the tokens are removed from the address bar.
- Review 2026-12-23 — a store belongs to one tenant: taken stores are disabled in the users page with a «band: <tenant>» note, `updateUserStoresAction` checks conflicts before touching existing links (`?xato=store_taken`, message in `adminErrorText`), and `supabase/migrations/20261223000001_store_tenants_one_tenant.sql` adds `unique(store_id)` (run in the SQL Editor).
- Review 2026-12-23 — `scripts/seed_users.mjs` resets the password of existing demo accounts to `DEMO_PASSWORD` (Admin API `PUT /auth/v1/admin/users/:id`), so one run repairs demo logins.
- Tests: 83 (users order / invitation history / store conflicts, invite fragment parsing, analytics series / shares / rate / floors).

### Fixed
- `store_update` and `product_update` moderation cards showed only the proposed values — now only the changed fields with before → after, plus the product name.
- `/admin/moderatsiya` 500 on the `profiles` embed (two FKs) — disambiguated with `profiles!submitted_by(full_name)`.
- Review 2026-12-23 — `/parol` changed the password of the account already signed in in the browser instead of the invitee: `/auth/v1/verify` returns hash tokens (implicit flow) but the `@supabase/ssr` browser client is PKCE-only, so `detectSessionInUrl` rejected them and `getSession()` kept the existing cookie session (an admin's). Fixed in `/parol`; the broken self-invite test account was removed and the demo passwords restored with `seed_users.mjs`.
- Review 2026-12-23 — `/parol` showed the browser-native validation bubble for a short/mismatched password: the form now uses `noValidate` and renders the site's own message box (`/login` too).
- Review 2026-12-23 — a store that already had a tenant could be ticked for a second tenant and saved without an error — rejected now (see Changed), and the duplicate links from the review test were cleaned up.

## 2026-12-22 — Stage 3: auth, roles and admin panel (0.3.0)
Source: developer, 2026-12-22 (stages 3.1–3.4 reviewed and confirmed in the browser; release 0.3.0; push held for the developer)

### Added
- Auth: `/login` (email + password, zod-validated Server Action → `signInWithPassword`), logout, httpOnly session cookies via `@supabase/ssr`; `proxy.ts` (Next.js 16 renamed `middleware` → `proxy`) refreshes the session on every request; `getAuthUser` reads the role through RLS; the header shows «Kirish» or the user + role + «Boshqaruv»/«Kabinet» + «Chiqish».
- Roles: guarded `/admin` (superadmin, content_manager) and `/kabinet` (tenant) with a 403 notice for the wrong role; login lands on `/admin` or `/kabinet`; `/kabinet` lists the tenant's own stores (RLS `getTenantStores`).
- Admin CRUD under `/admin`: stores (create/edit/delete, `search_text` rebuilt on save), categories (inline edit, FK-protected delete), promos (status live/pending/expired/off, datetime-local windows), floor names and zone label/polygon; every action is zod-validated, runs with the admin's session (RLS) and writes an `audit_log` row (service-role insert).
- The store form links floor and zone (`StoreLocationFields`): a zone belongs to one floor and one store — only free/own zones of the chosen floor are offered and the Server Action rejects a floor/zone mismatch.
- Superadmin-only `/admin/foydalanuvchilar`: user list with emails (Auth admin API), role change, tenant store links (`store_tenants`); self role change blocked; both changes audit-logged.
- Shared admin UI: `SelectField` (monochrome listbox via hidden input), centred `DeleteForm` modal, `StoreEditor`, `PromoEditor`, `telegramLink()` for a store's own Telegram handle.
- `scripts/seed_users.mjs` (4 demo accounts; password from `DEMO_PASSWORD` env only) and `scripts/check_rls.mjs` — 22 live RLS permission checks across anon / tenant / content_manager / superadmin.
- Tests: `tests/auth.test.ts`, `tests/admin.test.ts`, `tests/format.test.ts` → 42 tests.

### Changed
- All dropdowns are custom monochrome listboxes and destructive actions use a centred modal; `docs/DESIGN.md` records the design rules (no native `<select>`, no `window.confirm`, ink focus ring, shape and motion rules).
- Docs: decisions, lessons and LEARNING entries for auth, admin CRUD, the demo-credentials policy and the floor/zone rule; README updated (demo accounts described without credentials — they are shared only in the submission channel).

### Fixed
- The store page printed the mall's demo handle (@newmall_demo) instead of the store's own Telegram.
- A store could be saved with floor 1 and a zone of floor 3; the mismatched demo row was moved to its zone's floor.

## 2026-12-21 — Stage 2: interactive map, promos and monochrome design polish (0.2.0)
Source: developer, 2026-12-21 (map, promos and design reviewed in the browser; limit home promos to 6; release and push)

### Added
- `/xarita`: floor switch (1–4), inline SVG zones from `zones.polygon`, pan/zoom with `svg-pan-zoom`; tapping a zone opens the store card and `?store=slug` highlights the zone.
- `/aksiyalar`: every promo that is active now (`starts_at <= now <= ends_at`); promo cards rise one by one on scroll.
- `POST /api/events`: `map_open`, `floor_switch` and `promo_view` events — validated with zod in a Route Handler, written with the service-role client (one `promo_view` per promo per browser session).
- `GET /api/suggest` + `SearchBox`: type-ahead store suggestions by prefix — Latin input is transliterated and matched on `name_uz`, Cyrillic on `name_ru`.
- `FilterSelect`: custom monochrome listbox (rounded panel, 8px gap, grey hover, keyboard/ARIA) that applies a filter immediately via `router.push(…, { scroll: false })`.
- `Reveal` component: CSS `revealRise` motion via IntersectionObserver, plus an `immediate` mount mode; `prefers-reduced-motion` respected.
- `supabase/seed_more.sql`: 103 more demo products and 8 more active promos, applied to the demo project (118 products, 14 active promos).
- Product list on the store card animates in; Vitest suite extended to 21 tests (map, promos, search, translit).

### Changed
- Design direction «monochrome editorial»: white paper + near-black bands, Inter Tight / Inter / Geist Mono, accent kept for primary CTAs only, monochrome cover art and map styling.
- Catalog grid replays the staggered rise on every filter/search change (keyed by the filter set); home page shows the 6 nearest promos with «Barcha aksiyalar →».
- Search fields list suggestions while typing and still submit on Enter; «Qo'llash» is now «Qidirish» — category/floor filters apply without it.
- Docs: RESEARCH §6.4 and §6.6, decisions (design direction, filter/search UX, reveal motion, seed apply, dark mode deferred), lessons.

### Fixed
- Revealed content vanished after the animation (base opacity rule + `backwards` fill) — hidden only via `:not(.is-in)`.
- Hover lift on revealed cards was blocked by `animation-fill-mode: both`; switched to `backwards`.
- Blue system `<select>` popups and blue focus rings removed (ink focus ring, custom listbox); stray accent dots and accent hover colours removed.

## 2026-12-19 — Stage 1: public site with catalog and search (0.1.0)
Source: developer, 2026-12-19 (Stage 1 finished and checked in the browser; release, then push)

### Added
- Next.js 16.5.3 app (App Router, TypeScript strict, Tailwind CSS 4.3.3) at the repo root, design tokens (#F7F7F5 background, #111111 text, #0B57D0 accent) and Inter (Latin + Cyrillic).
- Supabase schema `supabase/migrations/20261219000001_init.sql`: 11 tables (profiles, floors, zones, categories, stores, store_tenants, products, promos, change_requests, events, audit_log), trigram index on `stores.search_text`, `updated_at` and `handle_new_user` triggers, RLS policies (public read of active data, admin/tenant rules).
- Data API grants `supabase/migrations/20261219000002_grants.sql` for anon, authenticated and service_role (RLS still filters rows).
- Demo seed `supabase/seed.sql`: 9 categories, 4 floors, 30 zones (SVG polygons), 30 stores, 16 products, 8 promos (6 active, 1 expired, 1 inactive).
- `lib/supabase` clients: browser, server (`@supabase/ssr` cookies) and admin service-role (`server-only`).
- i18n uz (default) / ru with a `lang` cookie, LangSwitcher server action, Header and Footer (about, address, hours, contacts).
- Home page: store counter, search, 9 category chips, active promos.
- Catalog `/dokonlar` with search and category/floor filters; store card `/dokonlar/[slug]` with products, prices, availability, active promos and contacts; localized 404 page.
- `lib/translit.ts` + `lib/search.ts` (Cyrillic→Latin normalization, ILIKE tokens) and Vitest tests (10 tests; `npm test`).

### Changed
- Cache Components and partial prefetching disabled in `next.config.ts`: pages read the `lang` cookie and live Supabase data on every request (docs/decisions.md 2026-12-19).
- Vitest pinned to 3.2.7 with Vite 6.3.5 to match Node 20.16; config is `vitest.config.mts`.

### Fixed
- anon REST calls returned 401 «permission denied for table …» after the migration; fixed by the grants migration (docs/lessons.md 2026-12-19).
