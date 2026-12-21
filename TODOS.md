## Now
Stage 2 released (v0.2.0: map, promos, monochrome design polish; pushed with tag). Next: Stage 3 — auth, roles and admin panel (0.3.0); waiting for the developer's go-ahead on the Stage 3 plan.
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Stage 3 (0.3.0): Auth — login/logout (signInWithPassword), session cookie (@supabase/ssr), /login page
- [ ] Stage 3 (0.3.0): profiles.role + middleware/server checks: /admin (superadmin, content_manager), /kabinet (tenant)
- [ ] Stage 3 (0.3.0): Admin CRUD — stores, floors/zones, categories, promos; audit_log writes
- [ ] Stage 3 (0.3.0): user/role management (superadmin only); 2 demo tenant accounts (one owns 2–3 stores)
- [ ] Stage 3 (0.3.0): RLS policies complete; tests for permission checks (tenant cannot see another store)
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
