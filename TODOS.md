## Now
Phase 5 — Ship (1.0.0): `GET /health` + test, `docs/DEPLOY.md`, README jonli havola, VERSION 1.0.0, tag `v1.0.0` pushed; COSTS.md yangilandi (kunlik 12-24..12-26 + «Fazalar bo'yicha» jadval).
Blocker: Vercel deploy — sabab topildi: eski build statik preset bilan ketgan (`STATIC_BUILD_NO_OUT_DIR` — `dist` kutgan); sozlamalar endi Next.js + Node 22.x + Output default → REDEPLOY kerak → `/health` 200 tekshir.
Deadline: 2026-12-27. Keyin: Phase 6 — Reflect (PORTFOLIO.md, ai-log/PROGRESS.md).

## Open
- [ ] Vercel redeploy: Deployments → failed deployment (c5b3c6f) → ⋯ → **Redeploy** (yoki push) → `https://mall-portal-lake.vercel.app/health` 200 ekanini tasdiqla; sabab: eski build statik preset bilan ketgan (STATIC_BUILD_NO_OUT_DIR), sozlamalar tuzatilgan (Next.js, Output "Next.js default", Node 22.x)
- [ ] Topshirishdan oldin (deploy yashil bo'lgach): 2FA faktorlarini tozalash — `node scripts/reset_mfa.mjs superadmin@newmall.uz` va `node scripts/reset_mfa.mjs content@newmall.uz` (tekshiruvchi `/2fa` dagi yangi QR ni o'z TOTP ilovasi bilan ulaydi; sizning Ente Auth/kalitingiz kerak emas)
- [ ] Topshirishda: 4 demo akkaunt login/parollarini topshirish kanalida yuborish (repo/README ga emas — OPEN_QUESTIONS #25): superadmin@, content@, tenant1@, tenant2@newmall.uz; parol = DEMO_PASSWORD
- [ ] (backlog, after ship) Dark mode via prefers-color-scheme — deferred; recipe in RESEARCH §6.6 / decisions 2026-12-21
- [ ] Har sessiya oxirida `python scripts/log_cost.py` (COSTS.md: kunlik qatorlar + faza bloki yangilanadi)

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
- [x] 4. Build — Stage 6: media + Storage RLS, admin/tenant uploads, floor_features + map redesign, links/access filter/QR demo, live map search, home page (hero photo+video, counts, strip, daily stores, chips), amenity features, design plans 6.6/6.7/6.8, 142 tests, 39 RLS checks, Lighthouse re-measured with perf fixes; released and tagged locally v0.6.0 (push pending developer) (0.6.0)
- [x] Phase 5 prep: `GET /health` + test, `docs/DEPLOY.md` (rollback bilan), README jonli havola, VERSION 1.0.0, tag `v1.0.0` pushed; Vercel deploy xatosi qoldi (1.0.0)
- [x] COSTS.md yangilandi: 12-24 tuzatildi ($0.4183), 12-25/12-26 qo'shildi, «Fazalar bo'yicha» jadval + `log_cost.py` `PHASE_SPANS`/jami tekshiruvi (1.0.0)
