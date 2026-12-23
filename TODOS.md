## Now
Stage 4 (0.4.0) pushed (2026-12-23). Stage 5.1 closed: admin 2FA browser-verified with Ente Auth; option (a) chosen — the demo-only `scripts/totp.mjs` stays with a clear explanation in README + SUBMISSION.md (no secret, not used by app code, removed before launch). Stage 5.2 implemented: rate limiting for `/api/events` (30/min/IP), login (10/10 min per IP+email) and `/api/suggest` (60/min/IP) — `rate_limits` table + `hit_rate_limit()` RPC; in-memory fallback works until the migration is applied; 93 tests; live-verified (429 + Retry-After, login rate message). Needs: run `20261223000002_rate_limits.sql` in SQL Editor → `npm run check:rls` 29/29. 6 commits unpushed. Next: 5.3 CSV import — only after the developer's OK.
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Run `supabase/migrations/20261223000002_rate_limits.sql` in the Supabase SQL Editor, then `npm run check:rls` (expect 29/29; today only «service can call hit_rate_limit» fails)
- [ ] (backlog, after ship) Dark mode via prefers-color-scheme — deferred; recipe in RESEARCH §6.6 / decisions 2026-12-21
- [ ] Images: decide source — none (gradient covers) vs free stock (Unsplash/Pexels) vs AI (Gemini/Bing/Designer); queries + prompts in RESEARCH §6.5
- [ ] Run python scripts/log_cost.py at the end of every session to refresh ai-log/COSTS.md

## Phases
- [ ] 4. Build: stage by stage, VERSION + CHANGELOG + git tag per stage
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
