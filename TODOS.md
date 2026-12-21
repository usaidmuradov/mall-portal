## Now
Stage 2 (0.2.0): features verified; DESIGN «monochrome editorial» polish implemented (tokens, Inter Tight/Inter/Geist Mono, Reveal motion, two-row header + black footer, new hero/cards/map, focus states) — tsc/lint/21 tests/build ✓, HTTP checks ✓. Awaiting developer browser check; then Stage 2 release (0.2.0, CHANGELOG, tag, push).
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Design polish (monochrome editorial): tokens level 2 (ink/paper/grey, radius, shadow), Inter Tight + Geist Mono, two-row header (white + black nav band), black footer, hero (mono eyebrow + big title + pill search + stats), section headers, mono labels, StoreCard cover (monochrome gradient + monogram) + hover, PromoCard, monochrome map (selected black + legend), buttons/inputs/focus, mobile
- [ ] `Reveal` component (IntersectionObserver + CSS revealRise; prefers-reduced-motion) applied to sections/cards
- [ ] Images: decide source — none (gradient covers) vs free stock (Unsplash/Pexels) vs AI (Gemini/Bing/Designer); queries + prompts in RESEARCH §6.5
- [ ] Stage 2 (0.2.0): release after design polish — VERSION 0.2.0, CHANGELOG, git tag v0.2.0, push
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
