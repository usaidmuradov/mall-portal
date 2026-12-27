<h1 align="center">newmall</h1>

<p align="center">
  Savdo markazi uchun onlayn portal: do'kon katalogi, interaktiv qavat xaritasi, aksiyalar, admin panel va ijarachi kabineti.<br>
  <sub>Version 1.0.2 · Web · Next.js 16, Supabase (Postgres), Vercel</sub>
</p>

<p align="center"><b>Live demo:</b> <a href="https://mall-portal-lake.vercel.app">mall-portal-lake.vercel.app</a> · <a href="#part-2-for-engineers">For engineers</a></p>

---

# Part 1: the product

## Screenshots

| | |
|---|---|
| ![Bosh sahifa](docs/screenshots/home.jpg) | ![Qavatlar xaritasi](docs/screenshots/xarita.jpg) |
| **Bosh sahifa** — hero foto (desktopda video), qidiruv | **Qavatlar xaritasi** — tanlangan do'kon va kirishdan yo'l |
| ![Do'konlar](docs/screenshots/dokonlar.jpg) | ![Do'kon sahifasi](docs/screenshots/dokon.jpg) |
| **Do'konlar** — filtrlar va qidiruv | **Do'kon sahifasi** — mahsulot, narx, «Xaritada ko'rish» |
| ![Aksiyalar](docs/screenshots/aksiyalar.jpg) | |
| **Aksiyalar** — amaldagi takliflar | |

## Savdo markazida kerakli do'konni topish qiyin

Xaridor kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq, qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiyalar xaridorga yetib bormaydi. Ma'muriyatda tashrif va qidiruv statistikasi yo'q, ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq.

**newmall** — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor do'konni 3 ta bosishdan ko'p bo'lmagan qadamda topadi, qavat xaritasida joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kabinetdan kontentni yangilaydi; admin moderatsiya qiladi va statistikani ko'radi.

## Holat: 1.0.2 — sayt jonli: https://mall-portal-lake.vercel.app

1.0.2 (2026-12-27): sayt jonli — https://mall-portal-lake.vercel.app (`GET /health` → 200 `{"status":"ok","version":"1.0.2"}`); `/2fa`: qisqa matnlar, brauzer generatoriga «Ochish» havolasi (kalit bilan ochiladi), kalit yo'qolganda `reset_mfa` yo'riqnomasi; admin 2FA tugamaguncha sarlavhada «2FA ni yakunlash» + «Chiqish». Phase 5 (Ship): `docs/DEPLOY.md` (hosting, env, qadamlar, rollback), VERSION 1.0.2, teglar `v1.0.1` va `v1.0.2`. Vercel framework preseti `vercel.json` orqali `nextjs` qilib qadaldi (statik preset xatosi `STATIC_BUILD_NO_OUT_DIR` shu bilan hal qilindi).

Ishlayotgan qism — ommaviy sayt: katalog va qidiruv, do'kon kartochkasi, interaktiv qavat xaritasi, aksiyalar, ikki til. Stage 3 (0.3.0): auth (login/logout, sessiya, rollar), himoyalangan `/admin` va `/kabinet`, admin CRUD (do'konlar, kategoriyalar, aksiyalar, qavat/zonalar + audit jurnali), superadmin uchun foydalanuvchilar/rollar boshqaruvi, 25 ta RLS tekshiruvi. Stage 4 (0.4.0) tayyor: ijarachi kabineti (do'kon ma'lumotlari, mahsulot/narx, aksiya takliflari → `change_requests`, holati va admin izohi ko'rinadi), `/admin/moderatsiya` (tasdiq — payload qayta tekshirilib qo'llanadi; rad — sabab bilan; do'kon va mahsulot tahririda «eski → yangi» farq hamda mahsulot nomi; audit), 6 ta analytics voqeasi UI dan yuboriladi (`search`, `store_card_view`, `contact_click`, `promo_view`, `map_open`, `floor_switch`), `/admin/analitika` (24 soat / 7 kun / 30 kun: turlar kesimi, eng faol do'konlar, eng ko'p qidirilganlar) va email orqali foydalanuvchi taklif qilish (`/admin/foydalanuvchilar`: email + ism + rol → Supabase `inviteUserByEmail` → ijarachi `/parol` sahifasida o'z parolini o'rnatadi; kutilayotgan taklif «Taklif yuborilgan» belgisi bilan). 2026-12-23 ko'rigidan keyin: `/admin/foydalanuvchilar` ikki bo'limga bo'lindi — taklif formasi + takliflar tarixi (kutilmoqda / qabul qilingan) va joriy foydalanuvchilar (doim superadmin → kontent menejer → ijarachilar tartibida); band do'kon boshqa ijarachiga tanlanmaydi. `/parol` sessiyani taklif qilingan akkauntga o'rnatadi (kirgan admin akkauntiga emas), parol maydonlarida ko'z ikonkasi bor; analitikada faollik diagrammasi, ulushlar, aloqa konversiyasi va qavatlar kesimi qo'shildi. Stage 5 (0.5.0) tayyor: 5.1 — admin 2FA (TOTP, Supabase MFA; `/2fa`, aal2 guardlari), 5.2 — rate limiting (`/api/events` 30/daqiqa/IP, login 10/10 daqiqa IP+email, `/api/suggest` 60/daqiqa/IP; Postgres `rate_limits` + `hit_rate_limit()`), 5.3 — CSV import (`/admin/import`: do'konlar va mahsulotlar; o'z RFC 4180 parseri, avval hammasini tekshirib keyin yozish), 5.4 — Lighthouse mobile: Performance 90–93, Accessibility 100 (eager reveal, kontrast, skip-link, label-in-name), 5.5 — independent xavfsizlik review (`docs/SECURITY_REVIEW.md`: faol do'kon uchun RLS siyosati, xavfsizlik headerlari, `/api/events` 2 KB body chegarasi, qabul qilingan risklar), 5.6 — to'liq tekshiruv (101 test, 32 RLS tekshiruvi) va README. Keyingi qadam: Faza 5 — deploy (1.0.0).

Stage 6 (0.6.0) — media va xarita: 6.1 — rasmlar (`media` Storage bucket + RLS, `next/image`, seed muqovalar `public/images/`, gradient fallback); 6.2 — admin rasm yuklash (do'kon coveri, aksiya, mahsulot, import `image_url`); 6.3 — ijarachi rasm yuklashi moderatsiya orqali; 6.4 — `floor_features` jadvali (kirish, zinapoya, eskalator, lift, WC, parkovka, atrium, koridor) + 4 qavat plani 800×500 to'rida qayta chizilgan; 6.5 — xarita UI redesign (slab + devor, koridor/atrium, feature bloklari, do'kon rasmlari klipPath bilan, kategoriya aksenti, tanlangan do'kon, legenda, tez tanlash); 6.6 — do'kon sahifasi va katalogdan «Xaritada ko'rish», **kirish nuqtasi filtri** (Kirish/Lift/Eskalator/Zinapoya — yo'l eng yaqin nuqtadan), `/qr` demo sahifasi (9 QR SVG, `?qr=` → qavat + nuqta + «Siz shu yerdasiz»); 6.7 — **xarita qidiruvi**: nom, mahsulot va kalit so'z→kategoriya lug'ati («tufli» → poyabzal do'konlari), yozayotganda jonli natijalar, kategoriya filtri; 6.8 — **bosh sahifa**: hero foto + qisqa video (desktop, `prefers-reduced-motion`), kategoriya kartochkalari do'kon soni bilan, tashrif strip (ochiq/yopiq holat, ish vaqti, manzil, telefon), kunlik 6 do'kon kartochkasi, mashhur qidiruvlar; 3–4-qavat bo'sh slotlari «O'yin maydoni» va «Dam olish zonasi» bloklari bilan to'ldirildi. Dizayn rejalari: `docs/DESIGN_6.6.md`, `docs/DESIGN_6.7.md`, `docs/DESIGN_6.8.md`.

### Demo akkauntlar (Stage 3)

`node scripts/seed_users.mjs` 4 ta demo akkauntni yaratadi: superadmin, kontent-menejer va 2 ijarachi (biri 3 do'konga, biri 1 do'konga ega). Parol kodda va README'da saqlanmaydi — skript uni `DEMO_PASSWORD` env (yoki lokal `.env`) dan o'qiydi; login va parollar topshirish kanalida beriladi (docs/OPEN_QUESTIONS.md #25). Akkauntlar faqat demo/portfolio ko'rigi uchun.

Yangi akkaunt (masalan, ijarachi) superadmin tomonidan `/admin/foydalanuvchilar` dagi «Yangi foydalanuvchi taklif qilish» formasi orqali email bilan taklif qilinadi — foydalanuvchi xatdagi havola orqali `/parol` sahifasida o'z parolini o'rnatadi. Supabase'ning ichki email xizmati xatni faqat loyiha jamoasi a'zolarining manzillariga yetkazadi va limiti past — demo uchun o'z Supabase akkaunt emailingizni kiriting; prod uchun custom SMTP sozlanadi.

Admin akkauntlar (`superadmin@newmall.uz`, `content@newmall.uz`) uchun **2FA (TOTP) majburiy**. Login + paroldan keyin `/2fa` sahifasi ochiladi: agar admin hali 2FA ulanmagan bo'lsa — QR kod va **«Maxfiy kalit»** (masalan `QQXC7BQ…`) chiqadi; kod bir marta to'g'ri kiritilgach, keyingi kirishlarda faqat 6 xonali kod so'raladi.

**6 xonali kodni olishning 3 yo'li — ilova o'rnatish shart emas:**

1. **Authenticator ilovasi bilan (telefonda):** Ente Auth, Google Authenticator, Aegis, 2FAS yoki Microsoft Authenticator — QR ni skanerlang (yoki «Maxfiy kalit» ni qo'lda kiriting) va ilova ko'rsatgan 6 xonali kodni `/2fa` ga yozib «Tasdiqlash» bosing.
2. **Ilovasiz, brauzerda:** `/2fa` dagi «Maxfiy kalit» ostidagi **«Ochish»** havolasini bosing — brauzer generatori (`totp.danhersam.com`) kalit bilan birga ochiladi va joriy 6 xonali kodni ko'rsatadi; o'sha kodni `/2fa` ga yozing (qo'lda ham bo'ladi: generator sahifasida «Your Secret Key» maydoniga kalitni qo'ying). ⚠️ Generator sahifasi kalitni saqlab qolmaydi: tabni yopmang, havolani xatchoifga qo'ying yoki kalitni o'zingiz saqlab qo'ying (masalan, Telegram «Saqlangan xabarlar»da) — yo'qolsa, `reset_mfa`.
3. **Ilovasiz, kompyuterda (repo skripti):** `/2fa` dagi «Maxfiy kalit» ni nusxalab, loyiha papkasidagi terminalda `node scripts/totp.mjs <kalit>` ni ishga tushiring (masalan `node scripts/totp.mjs QQXC7BQ…`) — skript joriy kodni chiqaradi; shu kodni `/2fa` ga yozing. Skript hech qanday sirni saqlamaydi va ilova kodida (server yoki brauzer) ishlatilmaydi — real ishga chiqarishdan oldin olib tashlanadi.

⚠️ «Tasdiqlash» ni kod maydonini **bo'sh** qoldirib bossangiz «Kod noto'g'ri yoki muddati o'tgan» xabari chiqadi — bu xato emas: 2FA kod kiritilishini talab qiladi. Ijarachi akkauntlari (`tenant1@`, `tenant2@`) 2FA siz kiradi. Authenticator yo'qolsa yoki qurilma almashsa: `node scripts/reset_mfa.mjs <email>` — faktorlarni o'chiradi, keyingi kirishda yangi QR chiqadi.

⚠️ **Agar `/2fa` da QR/kalit chiqmasdan darhol «Kodni kiriting» ochilsa** — bu akkauntda allaqachon tasdiqlangan TOTP faktori bor (maxfiy kalit faqat birinchi ulashda ko'rsatiladi). `reset_mfa` ni ishga tushiring: keyingi kirishda yangi QR va «Maxfiy kalit» chiqadi. Admin parolni kiritib 2FA ni tugatmaguncha sarlavhada «2FA ni yakunlash» (→ `/2fa`) va «Chiqish» turadi; ism, rol va «Boshqaruv» faqat 2FA dan keyin ko'rinadi.

**Demoni topshirishdan oldin:** admin faktorlarini `node scripts/reset_mfa.mjs superadmin@newmall.uz` va `node scripts/reset_mfa.mjs content@newmall.uz` bilan tozalang — aks holda admin panelga kirish sizning telefoningizdagi kodni talab qiladi. Shundan keyin baholovchi birinchi kirishda `/2fa` dagi yangi QR/kalitni ko'radi va yuqoridagi 1–3-usullardan biri bilan kod oladi (ilova o'rnatish shart emas).

- Bosqichlar rejasi: `docs/STAGES.md` · Qarorlar: `docs/decisions.md` · O'zgarishlar: `CHANGELOG.md`
- Talablar: `docs/PRD.md` · Arxitektura: `docs/ARCHITECTURE.md` · Tadqiqot: `docs/RESEARCH.md`

## Nima qila oladi (docs/PRD.md §5)

- Do'kon topish: kategoriya, qavat yoki lotin/kirill qidiruv; xaritada nom, mahsulot va kalit so'z bo'yicha jonli qidiruv.
- Interaktiv qavat xaritasi (inline SVG + svg-pan-zoom): 4 qavat, koridor/atrium, xizmat bloklari (kirish, zinapoya, eskalator, lift, WC, parkovka, o'yin maydoni, dam olish zonasi), do'kon rasmlari va kategoriya aksenti; tanlangan do'konga **kirish nuqtasidan yo'l** (Kirish / Lift / Eskalator / Zinapoya filtri), QR orqali ochish (`/qr`, `?qr=`).
- Do'kon kartochkasi: rasm, mahsulot/narx ro'yxati, ish vaqti, telefon, Telegram, «Xaritada ko'rish».
- Bosh sahifa: hero foto (+ desktopda qisqa video), kategoriya kartochkalari do'kon soni bilan, ochiq/yopiq holat va manzil strip'i, kunlik 6 do'kon, mashhur qidiruvlar.
- Aksiyalar bo'limi: muddati o'tganlari avtomatik yashiriladi.
- Ijarachi kabineti: o'z do'koni, mahsulot/narx, rasm va aksiya taklifi (admin tasdig'i bilan).
- Admin panel: do'konlar (rasm bilan), qavatlar, kategoriyalar, aksiyalar, moderatsiya, rollar, audit jurnali, CSV import (`/admin/import`).
- Analitika: 6 voqea (qidiruv, kartochka, aloqa, aksiya, xarita, qavat) — kun/hafta/oy.
- Ikki til: o'zbek (lotin, standart) va rus; 2FA admin rollarga.

---

# Part 2: for engineers

## How it fits together

- `app/` — Next.js 16 App Router: ommaviy sahifalar (`/`, `/dokonlar`, `/dokonlar/[slug]`, `/xarita`, `/aksiyalar`, `/qr`, `/login`, `/parol`, `/2fa`), `/api/events`, `/api/suggest`, `/health`, himoyalangan `/admin` (CRUD, moderatsiya, analitika, foydalanuvchilar, CSV import) va `/kabinet` (ijarachi)
- `components/` — `HomeHero` + `HeroVideo`, `VisitStrip`, `StoreCard`, `PromoCard`, `SearchBox`, `FilterSelect`, `Reveal`, `MapExplorer`, `FloorMap`, `MapAccessFilter`, `MapFloorSwitch`, `Header`/`Footer` (`admin/` va `map/` ichki komponentlar)
- `lib/` — Supabase clientlari, i18n lug'atlari, `translit.ts`, `search.ts`, `csv.ts` (RFC 4180 parser), `map.ts` (xarita geometriyasi, yo'l, legenda), `map-search.ts` (xarita qidiruvi), `media.ts` (rasm yuklash qoidalari), `hours.ts`, `home.ts`, `contact.ts`, `public-assets.ts`, `promos.ts`, `auth.ts` + `auth/`, `rate-limit.ts` + `rate-limit/`, `admin/`, `tenant/`
- `public/` — `images/stores` (30 do'kon muqovasi), `images/mall` (hero foto), `video/hero.mp4`, `qr/` (9 QR SVG)
- `proxy.ts` — Next.js 16 Proxy: Supabase sessiya cookie'sini yangilaydi
- `supabase/migrations/` — sxema + RLS + xarita ma'lumotlari; `supabase/seed.sql` + `supabase/seed_more.sql` — demo ma'lumot; `scripts/gen_qr.mjs` — QR generatori; `scripts/db_exec.mjs` — SQL faylni terminaldan qo'llash
- Batafsil: `docs/ARCHITECTURE.md` · Dizayn qoidalari: `docs/DESIGN.md`

## Run it locally

```bash
npm install
cp .env.example .env   # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, DEMO_PASSWORD
npm run dev            # http://localhost:3000
node scripts/seed_users.mjs   # 4 demo akkaunt (parol DEMO_PASSWORD dan; mavjudlarining parolini ham tiklaydi)
```

Baza: avval `supabase/migrations/20261219000001_init.sql` va `20261219000002_grants.sql`, keyin `supabase/seed.sql` va `supabase/seed_more.sql`, so'ng `supabase/migrations/` dagi qolgan fayllarni nomi tartibida (oxirgisi — `20261226000001_amenity_features.sql`) ishga tushiring. SQL Editor o'rniga terminaldan: `node scripts/db_exec.mjs <fayl.sql>` (har biri bitta tranzaksiyada).

Tekshiruvlar: `npm test` (Vitest, 143 test) · `npm run check:rls` (39 RLS tekshiruvi) · `npm run lint` · `npx tsc --noEmit` · `npm run build`.

Lighthouse (mobile, lokal `next start`, Lighthouse 12.6.1, 2026-12-26): Performance 82–85 (`/`) · 79–83 (`/dokonlar`) · 87–90 (`/dokonlar/nur-moda`) · 77–80 (`/xarita`) · 83–88 (`/aksiyalar`); Accessibility 100 · Best-practices 96–100 · SEO 100 · CLS 0. Eslatma: raqamlar mashina yuklamasiga qarab o'zgaradi (TBT), o'lchov ishlab turgan dev mashinada olingan (Stage 5.4: 90–93 tinchroq muhitda edi). Stage 6.9 optimizatsiyasi: hero videosi faqat desktopda mount (`HeroVideo`), xarita rasmlari 256w thumbnail, katalogning birinchi kartasi SSR `is-in` + `fetchPriority=high`, xarita so'rovlari bitta Supabase bosqichida.

Xavfsizlik: 2FA (TOTP) admin rollarga, rate limiting, xavfsizlik headerlari (`next.config.ts`), `/api/events` 2 KB body chegarasi, 39 RLS tekshiruvi; independent review natijasi — [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

## Deploy

Jonli havola: https://mall-portal-lake.vercel.app (Vercel Hobby + Supabase Free). To'liq qo'llanma, env o'zgaruvchilari va rollback: [`docs/DEPLOY.md`](docs/DEPLOY.md). Deploydan keyingi tekshiruv: `GET /health` → `{"status":"ok","version":"1.0.2"}`.

## Docs

[PRD](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN.md) · [Stages](docs/STAGES.md) · [Security review](docs/SECURITY_REVIEW.md) · [Decisions](docs/decisions.md) · [Research](docs/RESEARCH.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
