# Decisions

Every decision someone could question later: a library, database, architecture,
hosting, data format, or an approach tried and rejected. Newest first.
Never edit an old entry: add a new one that supersedes it and say so.

## 2026-12-18 — Design palette: paper-white #F7F7F5, near-black #111111, one blue accent #0B57D0 (60-30-10)
Why: Developer chose the blue accent (option B, 2026-12-18) from the colour research in RESEARCH.md §2.5; #0B57D0 has 5.95:1 contrast on #F7F7F5 (WCAG AA normal text needs 4.5:1) and the research recommends neutrals plus one accent in a 60-30-10 split.
Rejected: Red #C1272D (option A — also passes AA at 5.44:1); gold #B8860B (3.03:1 — large text/icons only).
Revisit when: The client's brandbook arrives or usability testing shows the accent does not work.

## 2026-12-18 — Demo categories are 9 (the eight specialised + "Boshqa") and demo shop names are invented Uzbek names (supersedes the 8-category part of the 2026-12-18 demo dataset entry)
Why: Developer's D3 answer (2026-12-18): "Boshqa" catches directions outside the eight specialised categories; invented Uzbek shop names were chosen for the demo (Q4) to avoid trademark issues.
Rejected: Keeping exactly 8 categories (no place for other directions); real international brand names (trademark risk, no permission).
Revisit when: The client's real tenant registry arrives — replace the seed data.

## 2026-12-18 — Stack confirmed after Phase 2 research: Next.js (App Router) + Supabase (Postgres, Auth, Storage) + Vercel Hobby
Why: Developer confirmed D6 and D7 (2026-12-18) after research: Supabase Free fits the 30-shop demo (500 MB DB, 1 GB files, 50k MAU) and bundles DB, Auth and Storage with RLS; Vercel Hobby includes 100 GB Fast Data Transfer and 1M function invocations per month (official pages checked 2026-12-18).
Rejected: Neon + custom auth (more DB headroom but auth and file storage must be built by hand); Cloudflare Pages/Workers (100k requests/day and 10 ms CPU on the free Workers tier; extra work for Next.js SSR).
Revisit when: Free limits or Hobby fair-use rules become a constraint, or the project moves beyond the demo.

## 2026-12-18 — Floor map: inline SVG polygons with svg-pan-zoom; Leaflet CRS.Simple kept as fallback
Why: Developer confirmed D5 (2026-12-18); TZ requires SVG polygons tied to store_id with colour highlighting and full support on phone, tablet and computer (TZ §2), mobile-first (TZ §6), 360px+ in main browsers with keyboard and screen-reader basics (TZ §8); svg-pan-zoom adds pan/zoom with mouse events and a JS API (BSD-2-Clause; checked 2026-12-18).
Rejected: Leaflet CRS.Simple + ImageOverlay (kept as fallback — extra library), Mapbox image source (access token/account), Konva canvas (not DOM: harder accessibility and text), react-svg-map (good React events but no pan/zoom).
Revisit when: The map needs a full tile engine or the SVG maintenance becomes hard.

## 2026-12-18 — Auth: Supabase Auth (email + password), roles superadmin / content manager / tenant, 2FA (TOTP) in the MVP, tenants invited by email
Why: Developer confirmed D9 and decided 2FA is not postponed (2026-12-18); Supabase Auth provides email/password, MFA (TOTP/phone), JWT and Row Level Security, and its inviteUserByEmail admin API sends an invitation link so the tenant sets their own password (Supabase docs checked 2026-12-18: invite links expire after 1 hour by default).
Rejected: Custom auth with hashed passwords (more code to secure); deferring 2FA (developer: time is enough); admin-set temporary passwords (the invited user setting their own password is simpler and safer for users).
Revisit when: Auth moves to another provider or MFA needs SMS/paid add-ons.

## 2026-12-18 — Cline (VS Code) session costs are logged by scripts/log_cost.py from ~/.cline/data/sessions
Why: Cline's VS Code extension has no hooks or /cost command (plugins/hooks exist only for the SDK, CLI and Kanban), but every session is saved with metadata.totalCost, tokensIn, tokensOut and cacheReads in <home>/.cline/data/sessions/<id>/<id>.json; the script filters sessions by workspace_root and updates ai-log/COSTS.md with no API keys and no manual copying.
Rejected: Copying numbers by hand from the Cline UI or the OpenRouter activity page (skipped in practice); OpenRouter /api/v1/credits (account-wide total, not per project, needs the API key in env); a scheduled task writing the file every few minutes (noisy git diffs).
Revisit when: Cline adds hooks to the VS Code extension, its session JSON format changes, or the developer switches tools.

## 2026-12-18 — Phase gates: the next phase starts only after the developer confirms the report in writing; commits and pushes only on the developer's instruction
Why: Developer's correction on 2026-12-18 after the AI fetched Phase 2 research sources before Phase 1 was signed off; the workflow in AGENTS.md is phase by phase, with the developer in control of commits and pushes.
Rejected: AI-initiated phase transitions and self-committing (the work moves ahead of the developer's review and the report is skipped).
Revisit when: The developer explicitly delegates a phase gate or a commit decision to the AI.

## 2026-12-18 — MVP roles: superadmin, content manager, tenant; analyst role deferred to stage 2
Why: Developer's round-2 answer (2026-12-18): the analyst role is postponed, keeping the MVP to the roles the buyer-first flow and tenant moderation actually need; the analytics module stays in the MVP per the earlier scope decision, and its dashboard can be viewed by the superadmin.
Rejected: Adding a separate read-only analyst role now (extra permission wiring for a persona that can wait); dropping analytics from the MVP (TZ §3 lists it as mandatory; only the separate role is deferred).
Revisit when: Marketing needs separate read-only access without admin rights, or stage 2 starts.

## 2026-12-18 — MVP scope: the seven non-bot TZ modules plus the tenant web cabinet; Telegram bot deferred to stage 2
Why: The developer chose buyer-first scope with 9 days left to the 2026-12-27 deadline; dropping the bot keeps the MVP to website, catalog, interactive map, shop cards, promotions, admin panel, tenant web cabinet and analytics. The bot needs its own Bot API, webhook and moderation flow on top of the same data.
Rejected: Building the bot inside the MVP (would split 9 days across two products and lower the quality of the buyer-facing site); dropping the bot entirely (the client asked for it in TZ §4, so it stays in stage 2).
Revisit when: The MVP is live and the admin dashboard is stable, or the client asks for the bot before stage 2.

## 2026-12-18 — Tenant self-service goes through a web cabinet with admin moderation
Why: The bot is out of the MVP, and TZ §5 requires tenants to update only their own shop while an admin approves changes and keeps a history; a web cabinet reuses the same auth and database as the admin panel.
Rejected: Editing through a Telegram bot (needs the bot plus a separate auth and moderation path); admin-only editing (30 demo shops and 30+ real tenants would make the admin the bottleneck).
Revisit when: The Telegram bot is added in stage 2 — it should call the same moderation API rather than duplicate it.

## 2026-12-18 — Demo dataset and temporary brand: newmall, 4 floors, 30 shops, 8 categories
Why: The client's TZ leaves the name, floor count, tenant registry and floor plans open (TZ §III, OPEN_QUESTIONS #1–2); the developer chose newmall, 4 floors, 30 shops and 8 categories so the map, catalog and filters can be built and tested now.
Rejected: Waiting for the real registry and DWG/PDF floor plans (would block all Phase 4 work); a smaller demo of 1 floor and 5 shops (not enough to test floor switching and category filters).
Revisit when: The client sends the real brandbook, tenant registry and floor plans — replace the seed data and brand assets.

<!--
## YYYY-MM-DD — <the decision, one line>
Why: <the reason, with the number or evidence that settled it>
Rejected: <alternatives and why not>
Revisit when: <the condition that would change it>
-->
