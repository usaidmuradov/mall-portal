## Now
2026-12-27 tekshiruv: /2fa da QR chiqmasligining sababi topildi — adminlarda `verified` TOTP faktor bor edi (kalit faqat enrollmentda ko'rsatiladi), faktorlar reset_mfa bilan tozalandi. 1.0.2 tuzatildi: challenge hint'da reset buyrug'i, brauzer TOTP havolasi, header'da aal1 «2FA ni yakunlash» holati (commit+tag tayyor; localhost'da oqim tasdiqlandi — 08:45 enroll → 08:46 verified).
Qolgan: push + deploy tekshiruv; topshiriq formasi; 4 demo parol Telegram orqali; topshirishdan oldin `reset_mfa` (superadmin'da 08:46 dagi test faktori turibdi!); (ixtiyoriy) demo video.

## Open
- [ ] Topshirishda: 4 demo akkaunt login/parollarini topshirish kanalida (Telegram) yuborish (repo/README ga emas — OPEN_QUESTIONS #25): superadmin@, content@, tenant1@, tenant2@newmall.uz; parol = DEMO_PASSWORD
- [ ] Topshiriq formasi (mohirdev-intensive/ai-era-junior-template): title `[Topshiriq] <Ism Familiya> — newmall`; repo + jonli sayt havolalari; Asosiy AI vosita (None emas); 3 ta o'rganish + qiyinchilik matni PORTFOLIO.md dan; 2 ta tasdiqlash checkbox
- [ ] (ixtiyoriy) Demo video (1–2 daq) yozib, havolasini PORTFOLIO.md §2 ga qo'yish
- [ ] (backlog, after ship) Dark mode via prefers-color-scheme — deferred; recipe in RESEARCH §6.6 / decisions 2026-12-21
- [ ] Har sessiya oxirida `python scripts/log_cost.py` (COSTS.md: kunlik qatorlar + faza bloki yangilanadi)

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
- [x] 4. Build — Stage 5: admin 2FA (TOTP), rate limiting (Postgres), CSV import, Lighthouse mobile pass (perf 90–93, a11y 100), independent security review (RLS active-store policies, headers, `/api/events` 413), 101 tests, 32 RLS checks; released and tagged locally v0.5.0 (push pending developer) (0.5.0)
- [x] 4. Build: all five stages released — 0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.5.0 (0.5.0)
- [x] Stage 5 + Phase 4 pushed to origin: `main` (20 commits) + tag `v0.5.0`; Phase 4 costs in `ai-log/COSTS.md` (0.5.0)
- [x] 4. Build — Stage 6: media + Storage RLS, admin/tenant uploads, floor_features + map redesign, links/access filter/QR demo, live map search, home page (hero photo+video, counts, strip, daily stores, chips), amenity features, design plans 6.6/6.7/6.8, 142 tests, 39 RLS checks, Lighthouse re-measured with perf fixes; released and tagged locally v0.6.0 (push pending developer) (0.6.0)
- [x] Phase 5 prep: `GET /health` + test, `docs/DEPLOY.md` (rollback bilan), README jonli havola, VERSION 1.0.0, tag `v1.0.0` pushed; Vercel deploy xatosi qoldi (1.0.0)
- [x] COSTS.md yangilandi: 12-24 tuzatildi ($0.4183), 12-25/12-26 qo'shildi, «Fazalar bo'yicha» jadval + `log_cost.py` `PHASE_SPANS`/jami tekshiruvi (1.0.0)
- [x] 5. Ship: jonli URL https://mall-portal-lake.vercel.app (`/health` 200, 1.0.1), `docs/DEPLOY.md` (rollback bilan), `vercel.json` framework pin, tag `v1.0.1` (1.0.1)
- [x] `/osish`: `ai-log/PROGRESS.md` yangilandi (106 prompt, o'rtacha 4.8/5; 26 mavzu: 8 understood / 18 needs review); `reset_mfa` ishga tushirildi (superadmin faktori o'chirildi, content@ da faktor yo'q edi); README/SUBMISSION ga «authenticator ilova shart emas» qatorlari qo'shildi (1.0.1)
- [x] 6. Reflect: PORTFOLIO.md o'z so'zlaringiz bilan to'ldirildi (§1–§8), PROGRESS.md yangilandi — barcha 6 faza yopildi (1.0.1)
- [x] 1.0.2 review fixes (/2fa): challenge hint'da `reset_mfa` buyrug'i, enrollment'da brauzer TOTP havolasi (totp.danhersam.com), header'da aal1 uchun «2FA ni yakunlash» + Chiqish (ism/rol/Boshqaruv faqat aal2); admin faktorlar `reset_mfa` bilan tozalandi (0 faktor qoldi) (1.0.2)
