# Changelog

Notable changes to this project. Newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: [SemVer](https://semver.org/).

<!--
Every release (end of a stage) gets one entry. The version in parentheses equals the VERSION file.

## YYYY-MM-DD — Short description (X.Y.Z)
Source: <who asked>, <date> (<their words or the reason>)

### Added
- One item per bullet; the first line stands alone.
### Changed
### Fixed
### Removed

Then: git tag -a vX.Y.Z -m "Short description" && git push --tags
-->

## 2026-12-19 — Stage 1: public site with catalog and search (0.1.0)
Source: developer, 2026-12-19 (Stage 1 finished and checked in the browser; release, then push)

### Added
- Next.js 16.5.3 app (App Router, TypeScript strict, Tailwind CSS 4.3.3) at the repo root, design tokens (#F7F7F5 background, #111111 text, #0B57D0 accent) and Inter (Latin + Cyrillic).
- Supabase schema `supabase/migrations/20261219000001_init.sql`: 11 tables (profiles, floors, zones, categories, stores, store_tenants, products, promos, change_requests, events, audit_log), trigram index on `stores.search_text`, `updated_at` and `handle_new_user` triggers, RLS policies (public read of active data, admin/tenant rules).
- Data API grants `supabase/migrations/20261219000002_grants.sql` for anon, authenticated and service_role (RLS still filters rows).
- Demo seed `supabase/seed.sql`: 9 categories, 4 floors, 30 zones (SVG polygons), 30 stores, 16 products, 8 promos (6 active, 1 expired, 1 inactive).
- `lib/supabase` clients: browser, server (`@supabase/ssr` cookies) and admin service-role (`server-only`).
- i18n uz (default) / ru with a `lang` cookie, LangSwitcher server action, Header and Footer (about, address, hours, contacts).
- Home page: store counter, search, 9 category chips, active promos.
- Catalog `/dokonlar` with search and category/floor filters; store card `/dokonlar/[slug]` with products, prices, availability, active promos and contacts; localized 404 page.
- `lib/translit.ts` + `lib/search.ts` (Cyrillic→Latin normalization, ILIKE tokens) and Vitest tests (10 tests; `npm test`).

### Changed
- Cache Components and partial prefetching disabled in `next.config.ts`: pages read the `lang` cookie and live Supabase data on every request (docs/decisions.md 2026-12-19).
- Vitest pinned to 3.2.7 with Vite 6.3.5 to match Node 20.16; config is `vitest.config.mts`.

### Fixed
- anon REST calls returned 401 «permission denied for table …» after the migration; fixed by the grants migration (docs/lessons.md 2026-12-19).
