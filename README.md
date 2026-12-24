<h1 align="center">newmall</h1>

<p align="center">
  Savdo markazi uchun onlayn portal: do'kon katalogi, interaktiv qavat xaritasi, aksiyalar, admin panel va ijarachi kabineti.<br>
  <sub>Version 0.5.0 · Web · Next.js 16, Supabase (Postgres), Vercel</sub>
</p>

<p align="center"><b>Live demo:</b> Faza 5 da qo'shiladi · <a href="#part-2-for-engineers">For engineers</a></p>

---

# Part 1: the product

## Savdo markazida kerakli do'konni topish qiyin

Xaridor kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq, qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiyalar xaridorga yetib bormaydi. Ma'muriyatda tashrif va qidiruv statistikasi yo'q, ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq.

**newmall** — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor do'konni 3 ta bosishdan ko'p bo'lmagan qadamda topadi, qavat xaritasida joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kabinetdan kontentni yangilaydi; admin moderatsiya qiladi va statistikani ko'radi.

## Holat: Faza 4 (Build) — Stage 1–5 tayyor: 0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.5.0

Ishlayotgan qism — ommaviy sayt: katalog va qidiruv, do'kon kartochkasi, interaktiv qavat xaritasi, aksiyalar, ikki til. Stage 3 (0.3.0): auth (login/logout, sessiya, rollar), himoyalangan `/admin` va `/kabinet`, admin CRUD (do'konlar, kategoriyalar, aksiyalar, qavat/zonalar + audit jurnali), superadmin uchun foydalanuvchilar/rollar boshqaruvi, 25 ta RLS tekshiruvi. Stage 4 (0.4.0) tayyor: ijarachi kabineti (do'kon ma'lumotlari, mahsulot/narx, aksiya takliflari → `change_requests`, holati va admin izohi ko'rinadi), `/admin/moderatsiya` (tasdiq — payload qayta tekshirilib qo'llanadi; rad — sabab bilan; do'kon va mahsulot tahririda «eski → yangi» farq hamda mahsulot nomi; audit), 6 ta analytics voqeasi UI dan yuboriladi (`search`, `store_card_view`, `contact_click`, `promo_view`, `map_open`, `floor_switch`), `/admin/analitika` (24 soat / 7 kun / 30 kun: turlar kesimi, eng faol do'konlar, eng ko'p qidirilganlar) va email orqali foydalanuvchi taklif qilish (`/admin/foydalanuvchilar`: email + ism + rol → Supabase `inviteUserByEmail` → ijarachi `/parol` sahifasida o'z parolini o'rnatadi; kutilayotgan taklif «Taklif yuborilgan» belgisi bilan). 2026-12-23 ko'rigidan keyin: `/admin/foydalanuvchilar` ikki bo'limga bo'lindi — taklif formasi + takliflar tarixi (kutilmoqda / qabul qilingan) va joriy foydalanuvchilar (doim superadmin → kontent menejer → ijarachilar tartibida); band do'kon boshqa ijarachiga tanlanmaydi. `/parol` sessiyani taklif qilingan akkauntga o'rnatadi (kirgan admin akkauntiga emas), parol maydonlarida ko'z ikonkasi bor; analitikada faollik diagrammasi, ulushlar, aloqa konversiyasi va qavatlar kesimi qo'shildi. Stage 5 (0.5.0) tayyor: 5.1 — admin 2FA (TOTP, Supabase MFA; `/2fa`, aal2 guardlari), 5.2 — rate limiting (`/api/events` 30/daqiqa/IP, login 10/10 daqiqa IP+email, `/api/suggest` 60/daqiqa/IP; Postgres `rate_limits` + `hit_rate_limit()`), 5.3 — CSV import (`/admin/import`: do'konlar va mahsulotlar; o'z RFC 4180 parseri, avval hammasini tekshirib keyin yozish), 5.4 — Lighthouse mobile: Performance 90–93, Accessibility 100 (eager reveal, kontrast, skip-link, label-in-name), 5.5 — independent xavfsizlik review (`docs/SECURITY_REVIEW.md`: faol do'kon uchun RLS siyosati, xavfsizlik headerlari, `/api/events` 2 KB body chegarasi, qabul qilingan risklar), 5.6 — to'liq tekshiruv (101 test, 32 RLS tekshiruvi) va README. Keyingi qadam: Faza 5 — deploy (1.0.0).

### Demo akkauntlar (Stage 3)

`node scripts/seed_users.mjs` 4 ta demo akkauntni yaratadi: superadmin, kontent-menejer va 2 ijarachi (biri 3 do'konga, biri 1 do'konga ega). Parol kodda va README'da saqlanmaydi — skript uni `DEMO_PASSWORD` env (yoki lokal `.env`) dan o'qiydi; login va parollar topshirish kanalida beriladi (docs/OPEN_QUESTIONS.md #25). Akkauntlar faqat demo/portfolio ko'rigi uchun.

Yangi akkaunt (masalan, ijarachi) superadmin tomonidan `/admin/foydalanuvchilar` dagi «Yangi foydalanuvchi taklif qilish» formasi orqali email bilan taklif qilinadi — foydalanuvchi xatdagi havola orqali `/parol` sahifasida o'z parolini o'rnatadi. Supabase'ning ichki email xizmati xatni faqat loyiha jamoasi a'zolarining manzillariga yetkazadi va limiti past — demo uchun o'z Supabase akkaunt emailingizni kiriting; prod uchun custom SMTP sozlanadi.

Admin akkauntlar (`superadmin@newmall.uz`, `content@newmall.uz`) uchun **2FA (TOTP) majburiy**: birinchi kirishda `/2fa` sahifasida QR kod va «Maxfiy kalit» chiqadi — bepul authenticator ilovasi (Ente Auth, Aegis, 2FAS, Authy, Microsoft Authenticator...) bilan QR ni skanerlab yoki kalitni qo'lda kiritib, 6 xonali kodni yozasiz; keyingi kirishlarda shu kod so'raladi. (QR — `otpauth://` havolasi, brauzerda ochilmaydi; telefon kamerasi uni matn/havola qilib ko'rsatadi.) Ilova o'rnatmasangiz, demo uchun: `node scripts/totp.mjs <kalit>` joriy 6 xonali kodni chiqaradi — bu yordamchi hech qanday sirni saqlamaydi (kod faqat siz kiritgan kalitdan hisoblanadi) va real ishga chiqarishdan oldin olib tashlanadi; 3-bosqich kaliti faqat authenticator ilovada turadi. Authenticator yo'qolsa: `node scripts/reset_mfa.mjs <email>` (service-role bilan faktorlarni o'chiradi, keyingi kirishda qaytadan ulanadi).

**Demoni topshirishdan oldin:** admin faktorlarini `node scripts/reset_mfa.mjs superadmin@newmall.uz` va `node scripts/reset_mfa.mjs content@newmall.uz` bilan tozalang — aks holda admin panelga kirish sizning telefoningizdagi kodni talab qiladi. Baholovchi birinchi kirishda o'z ilovasida `/2fa` dagi yangi QR ni ulaydi.

- Bosqichlar rejasi: `docs/STAGES.md` · Qarorlar: `docs/decisions.md` · O'zgarishlar: `CHANGELOG.md`
- Talablar: `docs/PRD.md` · Arxitektura: `docs/ARCHITECTURE.md` · Tadqiqot: `docs/RESEARCH.md`

## Nima qila oladi (docs/PRD.md §5)

- Do'kon topish: kategoriya, qavat yoki lotin/kirill qidiruv.
- Interaktiv qavat xaritasi (inline SVG + svg-pan-zoom), tanlangan do'kon rang bilan ajraladi.
- Do'kon kartochkasi: mahsulot/narx ro'yxati, ish vaqti, telefon, Telegram.
- Aksiyalar bo'limi: muddati o'tganlari avtomatik yashiriladi.
- Ijarachi kabineti: o'z do'koni, mahsulot/narx va aksiya taklifi (admin tasdig'i bilan).
- Admin panel: do'konlar, qavatlar, kategoriyalar, aksiyalar, moderatsiya, rollar, audit jurnali, CSV import (`/admin/import`).
- Analitika: 6 voqea (qidiruv, kartochka, aloqa, aksiya, xarita, qavat) — kun/hafta/oy.
- Ikki til: o'zbek (lotin, standart) va rus; 2FA admin rollarga.

---

# Part 2: for engineers

## How it fits together

- `app/` — Next.js 16 App Router: ommaviy sahifalar (`/`, `/dokonlar`, `/dokonlar/[slug]`, `/xarita`, `/aksiyalar`, `/login`, `/parol`, `/2fa`), `/api/events`, `/api/suggest`, himoyalangan `/admin` (CRUD, moderatsiya, analitika, foydalanuvchilar, CSV import) va `/kabinet` (ijarachi)
- `lib/` — Supabase clientlari, i18n lug'atlari, `translit.ts`, `search.ts`, `csv.ts` (RFC 4180 parser), `map.ts`, `promos.ts`, `auth.ts` + `auth/` (sessiya, 2FA qoidalari, actionlar), `rate-limit.ts` + `rate-limit/` (Stage 5.2 cheklovlari), `admin/` (validatsiya, import, audit, so'rovlar, actionlar)
- `proxy.ts` — Next.js 16 Proxy: Supabase sessiya cookie'sini yangilaydi
- `supabase/migrations/` — sxema + RLS; `supabase/seed.sql` + `supabase/seed_more.sql` — demo ma'lumot
- Batafsil: `docs/ARCHITECTURE.md` · Dizayn qoidalari: `docs/DESIGN.md`

## Run it locally

```bash
npm install
cp .env.example .env   # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, DEMO_PASSWORD
npm run dev            # http://localhost:3000
node scripts/seed_users.mjs   # 4 demo akkaunt (parol DEMO_PASSWORD dan; mavjudlarining parolini ham tiklaydi)
```

Baza: Supabase Dashboard → SQL Editor'da `supabase/migrations/20261219000001_init.sql`, `20261219000002_grants.sql`, `supabase/seed.sql`, `supabase/seed_more.sql`, `20261223000001_store_tenants_one_tenant.sql`, `20261223000002_rate_limits.sql`, `20261224000001_active_store_content_rls.sql` ni ketma-ket ishga tushiring (oxirgi uchtasi: bitta do'kon — bitta ijarachi, rate limiting hisoblagichi, nofaol do'kon mahsulot/aksiyalarini anondan yashirish).

Tekshiruvlar: `npm test` (Vitest, 101 test) · `npm run check:rls` (32 RLS tekshiruvi) · `npm run lint` · `npx tsc --noEmit` · `npm run build`.

Lighthouse (mobile, lokal `next start`): Performance 90–93 · Accessibility 100 · Best-practices 100 · SEO 100 — `/`, `/dokonlar`, `/dokonlar/nur-moda`, `/xarita`, `/aksiyalar` (Stage 5.4).

Xavfsizlik: 2FA (TOTP) admin rollarga, rate limiting, xavfsizlik headerlari (`next.config.ts`), `/api/events` 2 KB body chegarasi, 32 RLS tekshiruvi; independent review natijasi — [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

## Deploy

`docs/DEPLOY.md` — Faza 5 da yoziladi (rollback qadamlari bilan).

## Docs

[PRD](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN.md) · [Stages](docs/STAGES.md) · [Security review](docs/SECURITY_REVIEW.md) · [Decisions](docs/decisions.md) · [Research](docs/RESEARCH.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
