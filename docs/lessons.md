# Lessons

One line per mistake that was corrected or gotcha that was found, plus the rule
that prevents it next time. Newest first.

- 2026-12-18 — Started Phase 2 research (web fetches) before Phase 1 was signed off and without asking → Rule: finish the current phase, write the report, wait for the developer's explicit confirmation before starting the next phase; commit/push only when the developer says so.
- 2026-12-18 — The cost script wrote 14.5 h of work time by counting an 11.5 h break as activity, and its day row summed two Cline sessions of the same chat while the Cline UI shows only the running one → Rule: a journal gap longer than 60 minutes means the time is "unknown" unless the developer states it; the Izoh lists every Cline session id so the sum can be checked against the Cline UI.
- 2026-12-18 — Double-counted the cost: a continued Cline session's metadata.totalCost includes the whole conversation history (the morning $0.1711 was inside the $0.3668), so adding both session totals overcounted → Rule: sum the per-request metrics (ts + metrics.cost/inputTokens/outputTokens) inside each session's own time window from <id>.messages.json; keep each session's own cost in the Izoh so the split is visible.
- 2026-12-19 — After running the SQL migration in the Supabase SQL Editor the anon REST calls returned 401 "permission denied for table categories": on this project the new tables got no default grants (RLS is not a grant) → Rule: every schema migration also grants privileges (anon: select; authenticated: select/insert/update/delete; service_role: all) and alters default privileges; verify with an anon REST read after applying it.
- 2026-12-19 — POST /api/events returned 500 for an unknown `store_id`: the insert sent `payload: null`, but `events.payload` is `NOT NULL DEFAULT '{}'` — an explicit NULL violates NOT NULL even when a default exists → Rule: omit the key (or send `{}`) instead of null for NOT NULL DEFAULT columns, and cover the failing request in a live HTTP check, not only unit tests.
- 2026-12-19 — /xarita threw «Failed to execute 'removeChild' on 'Node'» on a floor switch and showed the map clipped to its first row: svg-pan-zoom moves every child of the `<svg>` into its own generated `<g>` viewport and removes the `viewBox` attribute (so the svg collapsed to the default 150 px height). → Rule: give svg-pan-zoom a single `<g>` child (source: it adopts such a group as viewport and moves nothing), size the wrapper with an aspect ratio and the svg with `h-full w-full`, and read a third-party lib's DOM mutations before mixing it with React.
- 2026-12-19 — UI/UX reference research was skipped in Phase 2–3 (only colour/contrast were researched), so the first public UI read as a plain MVP and the design had to be re-opened mid-build → Rule: before building customer-facing UI, fetch 3–5 real product sites in the same domain, write their layout patterns into RESEARCH.md (cards, filters, hero, map) and ask the developer for screenshots before choosing a direction.

<!--
- YYYY-MM-DD — <what happened> → Rule: <what we do from now on>
  e.g. 2026-12-20 — Deploy failed because .env was missing on the server → Rule: every new env var goes into .env.example in the same commit.
-->
