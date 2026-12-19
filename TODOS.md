## Now
Stage 1 (0.1.0): DB done (a7573b3). Next.js 16.5.3 skeleton + design tokens + i18n (uz/ru, `lang` cookie) + Header/Footer + real home page (categories, active promos, search → /dokonlar) verified (tsc/lint/build ✓, next start HTTP 200 in uz and ru) — committed. Next: developer reviews the site; then `/dokonlar` catalog (filters + search), `/dokonlar/[slug]` card, translit.ts + search.ts + Vitest.
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Stage 1 (0.1.0): Next.js 16 + Tailwind + Supabase setup (lib/supabase clients)
- [ ] Stage 1 (0.1.0): migrations + RLS (11 tables) + seed (4 floors, 30 shops, 9 categories, products, promos, demo users from env) — SQL files; developer runs them in the Supabase SQL Editor
- [ ] Stage 1 (0.1.0): design tokens, header/footer, home page, catalog, store card (with products/prices)
- [ ] Stage 1 (0.1.0): uz/ru switch + translit search + Vitest tests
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
