## Now
Stage 4.1 polish done: cabinet split into details / products / promos pages (proposal forms on top, active promos list), action links are pill buttons site-wide, allowedDevOrigins set for LAN dev; v0.3.0 is on origin. Next: 4.2 — `/admin/moderatsiya` (approve/reject with reason, apply to base tables, audit_log); awaiting the developer's OK.
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Stage 4 (0.4.0): `/admin/moderatsiya` — approve/reject change_requests with reason; apply payload to stores/products/promos; audit_log
- [ ] Stage 4 (0.4.0): events — verify all 6 event types are emitted from the UI (`search`, `store_card_view`, `contact_click`, `promo_view`, `map_open`, `floor_switch`)
- [ ] Stage 4 (0.4.0): `/admin/analitika` — day/week/month reports from `events` (superadmin + content_manager)
- [ ] Stage 4 (0.4.0): tests + release 0.4.0 (CHANGELOG, tag, push)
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
