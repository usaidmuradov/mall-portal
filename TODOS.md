## Now
Stage 5 (0.5.0) and Phase 4 pushed to origin. Stage 6 (0.6.0): 6.1 media, 6.2 admin rasm boshqaruvi, 6.3 ijarachi oqimi tayyor. 6.4 xarita ma'lumot qatlami yozildi: `20261225000001_floor_features.sql` + `20261225000002_map_layout.sql` (32 feature, 30 zona qayta chizildi), `lib/map.ts` helperlari, `getFloorFeatures`, `check_rls` 39 — SQL Editor'da 2 migratsiya ketma-ket qo'llanadi va `npm run check:rls` 39/39 tekshiriladi (hozircha `/xarita` da faqat yangi zonalar ko'rinadi; belgilar 6.5 da). Next: 6.5 xarita UI — ruxsatingiz bilan; keyin 6.6 havolalar + QR, 6.7 reliz, Faza 5 (Ship → 1.0.0).
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] (backlog, after ship) Dark mode via prefers-color-scheme — deferred; recipe in RESEARCH §6.6 / decisions 2026-12-21
- [ ] Run python scripts/log_cost.py at the end of every session to refresh ai-log/COSTS.md

## Phases
- [ ] 5. Ship: live URL, docs/DEPLOY.md with rollback steps
- [ ] 6. Reflect: PORTFOLIO.md, ai-log/PROGRESS.md

## Done
- [x] Fork the template (0.0.0)
- [x] Choose a project: mall-portal (0.0.0)
- [x] 1. Brainstorm: docs/brainstorm/01, docs/OPEN_QUESTIONS.md, docs/PRD.md v0.1 (0.0.0)
- [x] 2. Research: docs/RESEARCH.md v0.2 with sources (0.0.0)
- [x] 3. Planning: PRD v0.2, ARCHITECTURE.md, STAGES.md, decisions, README (0.0.0)
- [x] 4. Build — Stage 1: DB schema + grants + RLS + seed, Next.js 16 app, tokens, i18n, home, catalog, store card, translit search + Vitest tests; released and pushed (0.1.0)
- [x] 4. Build — Stage 2: /xarita (svg-pan-zoom), /aksiyalar, /api/events (map_open, floor_switch, promo_view), /api/suggest + SearchBox, FilterSelect, Reveal motion, monochrome editorial design, seed_more applied (118 products, 14 active promos), 21 tests; released and pushed (0.2.0)
- [x] 4. Build — Stage 3: auth (/login, logout, proxy.ts session refresh), role guards (/admin, /kabinet, 403), admin CRUD (stores, categories, promos, floors/zones + audit_log), superadmin user/role management, floor↔zone link, 42 tests, 22 RLS checks; released 0.3.0 (tag local, push pending developer)
- [x] 4. Build — Stage 4: tenant cabinet (`change_requests` + zod allowlists), moderation (approve re-validates + applies, reject with reason, before → after diff, product name), 6 analytics events + `/admin/analitika` (24h/7d/30d, top stores/queries), email invitations (`inviteUserByEmail` → `/parol`, pending badge), 68 tests; released and tagged locally v0.4.0 (push pending developer); review fixes 2026-12-23: `/parol` session bug, password eye + `noValidate`, users page split + fixed role order, one store per tenant, analytics depth (chart, shares, conversion, floors), 83 tests (0.4.0)
- [x] Stage 4 pushed to origin: `main` (12 commits) + tag `v0.4.0`; DB constraint `store_tenants_store_id_key` applied (0.4.0)
- [x] 4. Build — Stage 5: admin 2FA (TOTP), rate limiting (Postgres), CSV import, Lighthouse mobile pass (perf 90–93, a11y 100), independent security review (RLS active-store policies, headers, `/api/events` 413), 101 tests, 32 RLS checks; released and tagged locally v0.5.0 (push pending developer) (0.5.0)
- [x] 4. Build: all five stages released — 0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.5.0 (0.5.0)
- [x] Stage 5 + Phase 4 pushed to origin: `main` (20 commits) + tag `v0.5.0`; Phase 4 costs in `ai-log/COSTS.md` (0.5.0)
