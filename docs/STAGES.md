# Rivojlanish bosqichlari (Stages)

> Faza 3 da tuzilgan (2026-12-19). Har bosqich 1–2 kunlik ish. Har bosqich oxirida: VERSION + CHANGELOG + `docs_check.py` + git tag. Muddat: 2026-12-27.
> Dasturchining o'rganish maqsadi — **xavfsizlik**: har bosqichda xavfsizlik vazifalari alohida yozilgan.

## Stage 1 — Poydevor va ommaviy sayt (o'qish rejimi) · 0.1.0 · 19–20 dek
**Maqsad:** ishlaydigan ommaviy sayt (o'qish rejimi): DB sxemasi, seed, bosh sahifa, katalog, do'kon kartochkasi, 2 til, lotin/kirill qidiruv.
**Vazifalar:**
- [x] Next.js 16 (App Router, TypeScript, Tailwind) loyihasi; `.env.example`; Supabase ulanish (`lib/supabase`)
- [x] Supabase migration: `profiles`, `floors`, `zones`, `categories`, `stores`, `store_tenants`, `products`, `promos`, `change_requests`, `events`, `audit_log` + RLS (anon faqat o'qiydi, yozish yopiq)
- [x] Seed: 4 qavat + zonalar (SVG polygonlar), 30 do'kon (o'zbekcha nomlar), 9 kategoriya (8 + «Boshqa»), mahsulot/narx namunalari, aksiyalar
- [x] Dizayn tokenlari: #F7F7F5 fon, #111111 matn, #0B57D0 aksent; Header/Footer (ish vaqti, manzil, aloqa)
- [x] Bosh sahifa: banner, qidiruv, kategoriya chiplari, amaldagi aksiyalar
- [x] `/dokonlar`: filtrlar (kategoriya, qavat) + qidiruv; `/dokonlar/[slug]`: do'kon kartochkasi (mahsulot/narx ro'yxati bilan)
- [x] Til: uz (standart) / ru almashtirish (`lib/i18n`, cookie)
- [x] `translit.ts` + `search.ts`: kirill→lotin, `search_text`; testlar (Vitest)
**Tayyor deb hisoblanadi (Definition of Done):**
- [x] ishlaydi va tekshirildi (telefon + kompyuter)
- [x] qidiruv lotin va kirillda bir xil natija (test o'tadi)
- [x] RLS tekshirildi: anon faqat o'qiydi, yoza olmaydi
- [x] VERSION = 0.1.0, CHANGELOG yozildi, `git tag -a v0.1.0`

## Stage 2 — Interaktiv xarita va aksiyalar · 0.2.0 · 21 dek
**Maqsad:** `/xarita` (SVG + svg-pan-zoom) va `/aksiyalar`.
**Vazifalar:**
- [x] `/xarita`: qavat tanlash (1–4), `zones.polygon` dan inline SVG, `svg-pan-zoom`
- [x] Zona bosilganda do'kon kartochkasiga o'tish; `?store=slug` — zona rang bilan ajraladi
- [x] `/aksiyalar`: faqat amaldagi (`starts_at <= now <= ends_at`); bosh sahifada aksiya bloklari
- [x] `map_open`, `floor_switch`, `promo_view` voqealari yozilishi (events)
- [x] Testlar: xarita↔do'kon bog'lanishi, aksiya muddati filtri
**DoD:** xarita mobil va kompyuterda ishlaydi; muddati o'tgan aksiya ko'rinmaydi; VERSION 0.2.0 + CHANGELOG + tag.

## Stage 3 — Auth, rollar va admin panel · 0.3.0 · 22–23 dek
**Maqsad:** Supabase Auth + rollar + admin panel (kontent CRUD).
**Vazifalar:**
- [x] Auth: login/logout (`signInWithPassword`), sessiya cookie (`@supabase/ssr`), `/login`
- [x] `profiles.role`; `proxy.ts` (Next 16) + server tekshiruvi: `/admin` (superadmin, content_manager), `/kabinet` (tenant)
- [x] Admin: do'konlar CRUD, qavatlar/zonalar, kategoriyalar, aksiyalar; `audit_log` yozilishi
- [x] Foydalanuvchi/rol boshqaruvi — faqat superadmin; 2 demo ijarachi akkaunti (biri 2–3 do'konga ega)
- [x] RLS siyosatlari to'liq; testlar: ruxsat tekshiruvlari (tenant boshqa do'konni ko'rmaydi) — `scripts/check_rls.mjs` (22 tekshiruv)
**DoD:** admin panel ishlaydi; rollar bo'yicha testlar o'tadi; VERSION 0.3.0 + CHANGELOG + tag.

## Stage 4 — Ijarachi kabineti, moderatsiya va analitika · 0.4.0 · 24–25 dek
**Maqsad:** `/kabinet`, moderatsiya navbati, analitika hisobotlari.
**Vazifalar:**
- [x] Kabinet: o'z do'koni(lari), do'kon maydonlari, mahsulot/narx, aksiya tahriri → `change_requests` (pending)
- [x] `/admin/moderatsiya`: tasdiq/rad (sabab bilan); tasdiqlanganda o'zgarish asosiy jadvalga yoziladi; `audit_log`
- [x] Ijarachi taklif holatini ko'radi (tasdiqda / tasdiqlangan / rad etilgan)
- [x] `events` yig'ish (6 voqea): `POST /api/events` + server tomonda tekshirish
- [x] `/admin/analitika`: kun/hafta/oy kesimida (superadmin + content_manager)
- [x] Testlar: moderatsiya oqimi, huquqlar, hisobot so'rovlari
**DoD:** to'liq oqim ishlaydi (ijarachi → moderatsiya → nashr); VERSION 0.4.0 + CHANGELOG + tag.

## Stage 5 — Xavfsizlik va sayqal · 0.5.0 · 26 dek
**Maqsad:** 2FA, rate limiting, CSV import, accessibility/performance, xavfsizlik tekshiruvi.
**Vazifalar:**
- [x] 2FA (TOTP) admin rollarga (superadmin, kontent-menejer) — Supabase MFA; majburiy
- [x] Rate limiting: `/api/events` va login urinishlari
- [x] CSV import (do'konlar/kontent)
- [x] Lighthouse mobile Performance ≥80; accessibility asoslari
- [x] Xavfsizlik bo'yicha independent review (yangi sessiya/vosita) va natijani yozish
- [x] Testlar to'liq; README yangilash
**DoD:** barcha testlar o'tadi; Lighthouse ≥80; xavfsizlik ro'yxati bajarilgan; VERSION 0.5.0 + CHANGELOG + tag.

## Stage 6 — Media va xarita · 0.6.0 · 24–26 dek (Ship oldidan; dasturchi taklifi, 2026-12-24; TZ tekshiruvi 2026-12-25)
**Maqsad:** saytga do'kon/mahsulot/mall rasmlari va qayta chizilgan interaktiv qavat xaritasi (izlanish: `docs/RESEARCH.md` §7; TZ: `projects/mall-portal/inputs/tz/TZ_UZ_RU.md` §2, §3, §6, §8, §12).
**Vazifalar:**
- [x] 6.1 Media asosi: `products.image_url`; `media` Storage bucket + RLS (public read; admin hammasi; tenant faqat o'z do'koni papkasiga); `lib/media.ts` (mime/hajm/URL whitelist) + testlar; `next/image` (remotePatterns); `StoreCard`/do'kon sahifasi rasm + gradient fallback; seed rasmlar `public/images/` (30 do'kon, mall, mahsulot namunalari); `check_rls` Storage tekshiruvlari
- [x] 6.2 Admin boshqaruvi: do'kon cover va aksiya rasmi yuklash (StoreEditor/PromoEditor), mahsulot rasmi (importda `image_url` + tahrir), audit
- [x] 6.3 Ijarachi oqimi: rasm yuklash → `change_requests` payload (zod allowlist, URL whitelist) → moderatsiya tasdig'ida qo'llanadi
- [x] 6.4 Xarita ma'lumot qatlami: `floor_features` jadvali + RLS (public read, admin write) + seed (4 qavat: kirish/chiqish, zinapoya, eskalator, lift, WC, parkovka, info, atrium, koridor); `zones.polygon` lar qayta chiziladi (atrium, koridor, do'konlar; mavjud zona kodlari va do'kon bog'lanishi saqlanadi); `lib/map.ts` — features, kategoriya palitrasi, markazlash helperlari + testlar; `check_rls` ga `floor_features` tekshiruvlari
- [x] 6.5 Xarita UI redesign: `FloorMap` — **kontrastli qavat plitasi** (xarita maydoni sahifa fonidan ajraladi: issiq-kulrang slab + 2px devor konturi, grid fon olib tashlanadi); **koridor va atrium** alohida fill/border bilan (atrium — oq + kontur + yorliq); feature'lar **chip/ikonka** ko'rinishida (inline SVG + DB yorlig'i: zinapoya, eskalator, lift, WC, parkovka, info, kirish/chiqish strelkalari); do'kon bloklari — rasm (clipPath) yoki monogramma + **kategoriya aksent chizig'i** (`categoryAccent`), hover/fokus; tanlangan do'kon — ink fill + avtomatik zoom/markaz; tanlangan do'kon kartasi (rasm, kategoriya, qavat-zona, «Kartochkani ochish»); qavat do'konlari uchun **tez tanlash chiplari** (xarita ostida); `?store=` berilganda qavatni do'kondan aniqlash (xato slug — belgilanmaydi); legenda (belgilar + ranglar); klaviatura fokusi; xarita sahifasi yangilanadi
- [x] 6.6 Havolalar, kirish nuqtasi filtri va QR demo: har bir do'kon sahifasida «Xaritada ko'rish» tugmasi, katalog kartochkalarida xarita havolasi (TZ: «натижа харитага боғланган»); **xarita tepasida kirish nuqtasi filtri — Lift (standart) / Eskalator / Zinapoya** — tanlangan tur bo'yicha yo'l chizig'i boshlanadi (eng yaqin shu turdagi feature'dan); `/qr` demo sahifasi — kirish/lift/eskalator uchun tayyor QR SVG lar (`public/qr/`, `scripts/gen_qr.mjs`, dev `qrcode`), `map_open` payloadiga `qr`; 360px mobil tekshiruv. **Dizayn rejasi: `docs/DESIGN_6.6.md`** (tugma darajasigacha; 2026-12-26; bajarildi)
- [x] 6.7 Xarita qidiruvi: xarita sahifasida qidiruv maydoni + kategoriya filtri; do'kon nomi bo'yicha qidiruv (lotin/kirill); **mahsulot/kalit so'z bo'yicha qidiruv** — «tufli» kabi so'rovda do'kon nomi mos kelmasa ham shu mahsulot sotiladigan do'konlar chiqadi (mahsulot nomlari bo'yicha + kalit so'z→kategoriya lug'ati, masalan tufli→poyabzal); natijani tanlash — xarita o'sha do'kon qavatiga o'tadi, do'kon tanlanadi va yo'l chizig'i ko'rsatiladi; testlar. **Dizayn rejasi: `docs/DESIGN_6.7.md`** (2026-12-26; bajarildi)
- [x] 6.8 Bosh sahifa: hero foto + ixtiyoriy qisqa video (TZ 19/135; `public/images/mall/hero.jpg`, `hero-mobile.jpg`, `public/video/hero.mp4`, `prefers-reduced-motion`, poster LCP, mobil=rasm); mashhur qidiruv chiplari (`krossovka`, `poyabzal`, `kiyim`, `sumka`, `sport`, `atir` → `/dokonlar?q=`); tashrif strip (`lib/hours.ts`: ochiq/yopiq Toshkent vaqti, ish vaqti, manzil, telefon, «Xaritada ko'rish»); kategoriya kartochkalari do'kon soni bilan (`getHomeCategories`); bosh sahifada 6 do'kon kartochkasi (kunlik rotatsiya `pickDailyStores`, `StoreCard`); i18n uz/ru; testlar. **Dizayn rejasi: `docs/DESIGN_6.8.md`** (2026-12-26; bajarildi; 360px vizual ko'rik — dasturchida)
- [x] 6.8 addendum — 3- va 4-qavat bo'sh slotlari: `floor_features` ga `playground` (3-qavat, «O'yin maydoni») va `lounge` (4-qavat, «Dam olish zonasi») qo'shildi (`20261226000001_amenity_features.sql`; `FEATURE_KINDS` 8→10, `FeatureIcon`, test); 30 do'kon va qavat sanoqlari o'zgarmadi
- [x] 6.9 Reliz: Lighthouse mobile qayta o'lchash (Perf 77–90, A11y/SEO 100, BP 96–100; 6.9 perf tuzatishlari), README + 5 skrinshot (`docs/screenshots/`), CHANGELOG 0.6.0, VERSION 0.6.0, lokal tag `v0.6.0`
**DoD:** rasmlar ko'rinadi va ruxsat doirasida almashtiriladi; xarita 4 qavatda to'liq kontekst bilan; TZ qabul mezonlari (qavat almashtirish, to'g'ri do'konni ko'rsatish, mobil 360px, klaviatura asoslari) bajarilgan; testlar/`check:rls`/Lighthouse yashil; VERSION 0.6.0 + CHANGELOG + tag. Telegram bot (TZ §4) — dasturchi qarori bilan bu bosqichga kirmaydi.

**Keyin (Faza 5 — Ship, 27 dek):** Vercel'ga deploy, `docs/DEPLOY.md` (rollback bilan), VERSION **1.0.0**.
