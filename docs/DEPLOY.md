# Deploy

> Faza 5. Boshqa odam shu fayl bo'yicha loyihani noldan ishga tushirishi va xato bo'lsa oxirgi yaxshi holatga qaytarishi kerak.

- **Jonli havola:** https://mall-portal-lake.vercel.app — production deploy holati: quyidagi «Holat» bo'limiga qarang.
- **Hosting:** Vercel (Hobby — bepul) — Next.js ilova; Supabase (Free — bepul) — Postgres + Auth + Storage. Vercel loyihasi: `newmall/mall-portal`; manba: GitHub `usaidmuradov/mall-portal`, `main` shoxi.
- **Kerakli environment o'zgaruvchilar:** (`.env.example` ga qarang, haqiqiy qiymatlarni hech qayerda yozmang)

| Nomi | Kimga kerak | Qayerdan olinadi |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ilova (build + runtime) | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ilova (build + runtime); ommaviy kalit, RLS himoya qiladi | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | faqat server (runtime: `/api/events`, admin amallari); **sir** — `NEXT_PUBLIC_` prefiksi bilan hech qachon qo'yilmaydi | Supabase → Project Settings → API |
| `DEMO_PASSWORD` | faqat lokal skript `scripts/seed_users.mjs` (Vercel'da shart emas) | o'zingiz tanlaysiz |
| `SUPABASE_DB_URL` | faqat lokal skript `scripts/db_exec.mjs` (Vercel'da shart emas) | Supabase → Database → Connection string → **Session pooler** |
| `SITE_URL` | ixtiyoriy: `npm run gen:qr` QR havolalarini jonli domenga qaratadi | `https://mall-portal-lake.vercel.app` |

## Noldan ishga tushirish

### 1. Supabase (baza, auth, storage)
1. supabase.com da yangi loyiha oching (Free reja). Eslatma: Free loyiha 1 hafta ishlatilmasa pauza bo'ladi — demo/tekshiruv oldidan kirib qo'ying.
2. SQL fayllarni **shu tartibda** qo'llang: `supabase/migrations/20261219000001_init.sql`, `20261219000002_grants.sql`, keyin `supabase/seed.sql` va `supabase/seed_more.sql`, so'ng `supabase/migrations/` dagi qolgan fayllar nomi tartibida (oxirgisi — `20261226000001_amenity_features.sql`). Usul: SQL Editor yoki terminaldan `node scripts/db_exec.mjs <fayl.sql>` (har biri bitta tranzaksiyada; `SUPABASE_DB_URL` Session pooler bo'lishi kerak).
3. Tekshirish: `node scripts/check_rls.mjs` — 39 tekshiruv yashil.
4. Demo akkauntlar: `.env` da `DEMO_PASSWORD` bo'lsa `node scripts/seed_users.mjs` (4 akkaunt; login va parollar topshirish kanalida beriladi — README).

### 2. Lokal ishga tushirish
```bash
npm ci
cp .env.example .env     # 3 ta asosiy kalit + DEMO_PASSWORD
npm run dev              # http://localhost:3000
```
Tekshiruvlar: `npm test` · `npm run check:rls` · `npm run lint` · `npx tsc --noEmit` · `npm run build`.

### 3. Vercel loyihasi
1. GitHub repo'ni Vercel'ga import qiling (`usaidmuradov/mall-portal`, `main` shoxi).
2. Sozlamalar: Root Directory — repo ildizi; Framework Preset — Next.js (avtomatik aniqlanadi); Install Command — `npm ci`; Build Command — `npm run build`; Node.js Version — **22.x** (lokal build Node 22.24.0 da tekshirilgan). (Repo ildizidagi `vercel.json` framework presetni `nextjs` qilib qadab qo'yadi — loyihada «Other» preset qolib ketgan holatda ham build to'g'ri ishlaydi.)
3. Environment Variables (Production + Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy: `main` ga push avtomatik production deploy qiladi; qo'lda: `npx vercel --prod`.

### 4. Deploydan keyingi tekshiruv
```bash
curl -s https://mall-portal-lake.vercel.app/health   # {"status":"ok","version":"1.0.0"}
```
- `/health` → 200, `status: "ok"`, `version` `VERSION` fayliga teng.
- `/`, `/dokonlar`, `/dokonlar/nur-moda`, `/xarita`, `/aksiyalar`, `/qr` ochiladi; `/xarita?qr=lift-f2` ishlaydi.
- Login + admin 2FA oqimi; analytics voqealari yoziladi (`SUPABASE_SERVICE_ROLE_KEY` Vercel'da bor).
- QR'larni jonli domenga qayta generatsiya qilish (ixtiyoriy): `SITE_URL=https://mall-portal-lake.vercel.app npm run gen:qr`.

## Rollback

**Vercel (eng tez, kodga tegmasdan):** Dashboard → `newmall/mall-portal` → Deployments → oxirgi yaxshi deployment → «…» → **Promote to Production** (Instant Rollback). Alias darhol eski deploymentga qaytadi. CLI: `npx vercel rollback` (ro'yxatdan tanlash) yoki `npx vercel promote <deployment-url>`.

**Kod orqali:** muammoli commitni `git revert <sha>` → `main` ga push → Vercel o'sha holatni qaytadan deploy qiladi.

**Baza:** migratsiyalar oldinga yo'nalgan (down skript yo'q). Rollback kerak bo'lsa: (a) Supabase → Database → Backups (yoki PITR) dan tiklash, yoxud (b) tuzatuvchi yangi migratsiya yozish (masalan, constraint ni avvalgi holatiga qaytarish). Har bir yangi migratsiyani deploydan oldin ko'rib chiqing.

**Rollbackdan keyin tekshirish:** `curl -s https://mall-portal-lake.vercel.app/health` → 200 va kutilgan `version`; asosiy 5 sahifa 200.

## Holat (2026-12-27, 1.0.2)
- **2026-12-27 — 1.0.2:** `/2fa` qisqa matnlar + «Ochish» havolasi (kalit URL hash'da: `totp.danhersam.com/#<kalit>`), challenge ekranida `reset_mfa` yo'riqnomasi, header'da aal1 uchun «2FA ni yakunlash»; commit `421bf3f`, tag `v1.0.2`; `GET /health` → 200 `{"status":"ok","version":"1.0.2"}`; demo oldidan MFA faktorlar tozalandi (4 akkauntda 0).
- **2026-12-26 — 1.0.1:** jonli https://mall-portal-lake.vercel.app — production deployment `GNSGv4zToUQ9VLngmXGjTJPGYWKD` (commit `73de3fb`); `GET /health` → 200 `{"status":"ok","version":"1.0.1"}`; `/`, `/dokonlar`, `/dokonlar/nur-moda`, `/xarita`, `/aksiyalar`, `/qr`, `/login` 200; `/api/suggest?q=nu` Supabase'dan JSON; `/admin` → 307.
- Eski xato (hal qilindi): loyiha statik («Other») preset bilan qurilgani uchun `[STATIC_BUILD_NO_OUT_DIR] No Output Directory named "dist"` berardi — dashboard'dagi Framework Preset = Next.js o'zgarishi buildga yetib bormadi; repo ildizidagi `vercel.json` (`{"framework": "nextjs"}`) muammoni hal qildi.
- `mall-portal-git-main-newmall.vercel.app` (branch URL) «Login – Vercel» ko'rsatadi — bu Vercel Authentication (Standard Protection) odatiy holati; tashrifchilar uchun ochiq havola — production domen `mall-portal-lake.vercel.app`.
- Supabase Free loyiha 1 hafta ishlatilmasa pauza bo'ladi — demo/tekshiruv oldidan Supabase'ga kirib turish kerak.
