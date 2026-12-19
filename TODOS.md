## Now
Stage 1 released as v0.1.0 (tag pushed to origin). Next: Stage 2 — `/xarita` (inline SVG + svg-pan-zoom) and `/aksiyalar`, then its release; waiting for the developer's go-ahead.
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Stage 2 (0.2.0): `/xarita` — floor switch 1–4, inline SVG from `zones.polygon`, svg-pan-zoom, zone → store card, `?store=slug` highlight
- [ ] Stage 2 (0.2.0): `/aksiyalar` page (active promos only) + home promo blocks; tests: map↔store link, promo expiry filter
- [ ] Stage 2 (0.2.0): record `map_open`, `floor_switch`, `promo_view` events through a server route
- [ ] Stage 2 (0.2.0): release — VERSION 0.2.0, CHANGELOG, git tag v0.2.0, push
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
