## Now
Stage 2 (0.2.0): features verified and map OK. DESIGN direction chosen — «monochrome editorial» (black/white bands, Inter Tight + Geist Mono, scroll-reveal motion, accent only for CTAs; RESEARCH §6.4). Next: implement design polish, verify in browser, then Stage 2 release (0.2.0, tag, push).
Deadline: 2026-12-27 (8 days from 2026-12-19). Scope is prioritized deliberately; it is never cut just because time is short.

## Open
- [ ] Design polish (monochrome editorial): tokens level 2 (ink/paper/grey, radius, shadow), Inter Tight + Geist Mono, two-row header (white + black nav band), black footer, hero (mono eyebrow + big title + pill search + stats), section headers, mono labels, StoreCard cover (monochrome gradient + monogram) + hover, PromoCard, monochrome map (selected black + legend), buttons/inputs/focus, mobile
- [ ] `Reveal` component (IntersectionObserver + CSS revealRise; prefers-reduced-motion) applied to sections/cards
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
