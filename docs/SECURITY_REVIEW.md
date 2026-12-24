# Xavfsizlik review — Stage 5.5 (independent review)

- **Sana:** 2026-12-24
- **Ko'lam:** `a64ffc8` (Stage 5.4 gacha; 0.5.0 oldidan)
- **Usul:** yangi sessiya — xulosalarga tayanmasdan fayllar qaytadan o'qildi, avtomatik skanlar va jonli HTTP/RLS tekshiruvlari bajarildi (AGENTS.md §7: «Independent review for risky code»).

## Nima tekshirildi

| Soha | Qanday | Natija |
|---|---|---|
| Auth oqimlari (`/login`, `/2fa`, `/parol`, logout, invite) | Kod o'qildi; `lib/auth/{actions,mfa,session}.ts`, `components/{LoginForm,TwoFactorForm,SetPasswordForm}.tsx` | Pass — zod validatsiya, neytral xato matni, `getUser()` serverda, invite `redirectTo` Supabase allow-list bilan cheklangan |
| RBAC / Server Action guardlari | Barcha `"use server"` fayllar skan qilindi: 19 ta action — 15 admin (`requireAdmin` 12, `requireSuperadmin` 3), 4 tenant (`requireTenant`); auth/i18n actionlari publik (login, logout, til) | Pass — guardsiz action yo'q |
| Service-role kaliti | `createAdminClient` chaqiruv joylari (11 ta): `/api/events` (rate limit + zod'dan keyin), admin actionlari (guarddan keyin), audit insert, admin queries (superadmin sahifasi guarddan keyin), rate-limit store, admin client o'zi | Pass — service key faqat serverda, `server-only` import |
| RLS siyosatlari | `20261219000001_init.sql` + keyingi migratsiyalar qayta o'qildi; `npm run check:rls` | **F1 topildi** → tuzatildi (quyida) |
| Ommaviy API (`/api/events`, `/api/suggest`) | Kod + HTTP: zod, rate limit, PostgREST filtr sanitizatsiyasi, body hajmi | **F4 topildi** → tuzatildi |
| XSS | `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`, `javascript:` — butun `app/components/lib` skani | Pass — 0 topilma; React standart escaping |
| Sirlar | `scripts/secrets_patterns.find_secret` bilan git'dagi 205 fayl skani; `git ls-files .env .env.local` | Pass — 0 topilma; `.env` git'ga tushmagan (faqat `.env.example`) |
| Bog'liqliklar | `npm audit --omit=dev` | Pass — 0 zaiflik |
| Sessiya cookie'lari | `@supabase/ssr` 0.12.7 `DEFAULT_COOKIE_OPTIONS` kodi tekshirildi | **F2 topildi** — docs tuzatildi, risk qabul qilindi |
| Xavfsizlik headerlari | `next.config.ts` + jonli HTTP javob | **F3 topildi** → tuzatildi |
| Rate limiting | `lib/rate-limit.ts`: events 30/60s/IP, login 10/600s/IP+email, suggest 60/60s/IP; Postgres `rate_limits` + anon/tenant RPC bloklari check_rls'da | Pass |
| Demo skriptlar | `scripts/totp.mjs`, `reset_mfa.mjs`, `seed_users.mjs` | Qabul qilingan risk — quyida |

## Topilmalar

### F1 — Medium — Nofaol do'kon mahsulot/aksiyalari anon uchun ochiq edi · **TUZATILDI**

- `products_public_read` = `using (true)`, `promos_public_read` faqat aksiya oynasini tekshirardi. `stores_public_read` nofaol do'konni yashirsa ham, uning mahsulotlari va faol aksiyalari to'g'ridan-to'g'ri Data API so'rovi bilan o'qilardi.
- **Dalil (tuzatishdan oldin):** `npm run check:rls` → 30 PASS, aynan 2 FAIL: `anon cannot read products of an inactive store`, `anon cannot read active promos of an inactive store`.
- **Tuzatish:** `supabase/migrations/20261224000001_active_store_content_rls.sql` — ikkala siyosat ham `exists (select 1 from stores s where s.id = ...store_id and s.is_active)` ni talab qiladi. `scripts/check_rls.mjs` ga 3 ta yangi tekshiruv (probe aksiya faol paytda ko'rinadi → do'kon nofaol qilingach mahsulot ham, aksiya ham ko'rinmaydi; probe o'chiriladi) → jami **32**.
- **Qo'llash:** Supabase SQL Editor'da migratsiyani ishga tushirish → `npm run check:rls` 32/32.

### F2 — Low (docs) — «httpOnly sessiya cookie» da'vosi noto'g'ri edi · **QABUL QILINDI, docs tuzatildi**

- `@supabase/ssr@0.12.7` standarti: `{ path: "/", sameSite: "lax", httpOnly: false, maxAge: 400 kun }`. Ya'ni `sb-...-auth-token` cookie JS o'qiydi — bu kutubxona dizayni: brauzer klienti `/2fa` (MFA challenge) va `/parol` (invite token → `setSession`) oqimlarida sessiyaga tayanadi.
- **Nega qabul qilindi:** cookie'ni `httpOnly: true` qilish MFA va invite oqimlarini server action'larga ko'chirishni talab qiladi (katta refactor, 5.5 hajmida emas). XSS yuzasi nolga yaqin: sink yo'q, React escaping, endi headerlar ham bor.
- **Tuzatildi:** izohlar `lib/supabase/server.ts`, `lib/auth/actions.ts`, `docs/ARCHITECTURE.md` §5 — endi haqiqatni yozadi.
- **Keyingi qadam (post-launch):** to'liq nonce-based CSP; agar httpOnly shart bo'lsa — MFA/invite token oqimlarini server action'ga ko'chirish.

### F3 — Low — Baseline xavfsizlik headerlari yo'q edi · **TUZATILDI**

- `next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `poweredByHeader: false`.
- **Jonli tekshiruv (`next start`, `:3135`):** barcha headerlar javobda, `X-Powered-By` yo'q. To'liq CSP (script-src/style-src) keyinga — Next.js inline skriptlarga nonce kerak.

### F4 — Low — `/api/events` katta JSON body'ni parse qilardi · **TUZATILDI**

- Rate limit (30/min/IP) bor edi, lekin body hajmi cheklanmagan edi.
- **Tuzatish:** `MAX_BODY_BYTES = 2048` — `Content-Length` va o'qilgan matn uzunligi tekshiriladi, oshsa `413 {"error":"payload too large"}`.
- **Jonli tekshiruv:** ~3 KB body → 413; oddiy event → 204.

## Qabul qilingan risklar / kuzatuvlar (o'zgartirilmadi)

- **`scripts/totp.mjs`** — faqat demo yordamchi (README/SUBMISSION'da hujjatlashtirilgan), sir saqlamaydi, app kodi import qilmaydi. Real launch oldidan o'chiriladi.
- **IP manbasi** — `x-forwarded-for` (Vercel o'zi yozadi); lokal proxysiz muhitda soxtalashtirish mumkin, productionda platforma nazorat qiladi.
- **Invite `redirectTo`** — `requestOrigin()` so'rov headerlaridan quriladi, lekin Supabase o'zining Redirect URLs allow-list'i bilan tekshiradi va ro'yxatda bo'lmasa Site URL'ga qaytadi. Kelajakda `NEXT_PUBLIC_SITE_URL` ustuvor qilinishi mumkin.
- **CSRF** — Server Action'lar Next.js'ning Origin/Host tekshiruvi bilan himoyalangan; formalar POST.
- **`events`, `audit_log`** — INSERT siyosati yo'q, faqat service-role yozadi (check_rls tasdiqlaydi).
- **`change_requests.payload`** — ijarachi yozgan JSON moderator tasdiqlashda qayta zod bilan tekshiriladi.
- **Ommaviy kontent** (`floors`, `zones`, `categories`) — anon o'qishi ataylab shunday (ochiq ma'lumot).

## Xulosa

Critical/High topilma yo'q. 1 Medium (F1) va 2 Low kod topilmasi tuzatildi va tekshirildi; 1 Low docs topilmasi tuzatilib, risk qabul qilindi. `npm run check:rls` migratsiya qo'llangach 32/32 bo'lishi kerak; testlar 101/101, tsc/lint/build 0.

