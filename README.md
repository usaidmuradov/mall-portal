<h1 align="center">newmall</h1>

<p align="center">
  Savdo markazi uchun onlayn portal: do'kon katalogi, interaktiv qavat xaritasi, aksiyalar, admin panel va ijarachi kabineti.<br>
  <sub>Version 0.3.0 · Web · Next.js 16, Supabase (Postgres), Vercel</sub>
</p>

<p align="center"><b>Live demo:</b> Faza 5 da qo'shiladi · <a href="#part-2-for-engineers">For engineers</a></p>

---

# Part 1: the product

## Savdo markazida kerakli do'konni topish qiyin

Xaridor kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq, qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiyalar xaridorga yetib bormaydi. Ma'muriyatda tashrif va qidiruv statistikasi yo'q, ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq.

**newmall** — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor do'konni 3 ta bosishdan ko'p bo'lmagan qadamda topadi, qavat xaritasida joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kabinetdan kontentni yangilaydi; admin moderatsiya qiladi va statistikani ko'radi.

## Holat: Faza 4 (Build) — Stage 1 (0.1.0), Stage 2 (0.2.0) va Stage 3 (0.3.0) tayyor

Ishlayotgan qism — ommaviy sayt: katalog va qidiruv, do'kon kartochkasi, interaktiv qavat xaritasi, aksiyalar, ikki til. Stage 3 (0.3.0) tayyor: auth (login/logout, sessiya, rollar), himoyalangan `/admin` va `/kabinet`, admin CRUD (do'konlar, kategoriyalar, aksiyalar, qavat/zonalar + audit jurnali), superadmin uchun foydalanuvchilar/rollar boshqaruvi, 22 ta RLS tekshiruvi. Stage 4 (0.4.0) davom etmoqda: ijarachi kabineti (do'kon ma'lumotlari, mahsulot/narx, aksiya takliflari → `change_requests`, holati ko'rinadi), `/admin/moderatsiya` (tasdiq — payload qayta tekshirilib qo'llanadi; rad — sabab bilan; do'kon tahririda «eski → yangi» farq; audit) va 6 ta analytics voqeasi UI dan yuboriladi (`search`, `store_card_view`, `contact_click`, `promo_view`, `map_open`, `floor_switch`) hamda `/admin/analitika` sahifasi (kun/hafta/oy hisobotlari: turlar kesimi, eng faol do'konlar, eng ko'p qidirilganlar) tayyor. Keyingi qadam — yakuniy testlar va 0.4.0 relizi. Keyin xavfsizlik (0.5.0), deploy (1.0.0).

### Demo akkauntlar (Stage 3)

`node scripts/seed_users.mjs` 4 ta demo akkauntni yaratadi: superadmin, kontent-menejer va 2 ijarachi (biri 3 do'konga, biri 1 do'konga ega). Parol kodda va README'da saqlanmaydi — skript uni `DEMO_PASSWORD` env (yoki lokal `.env`) dan o'qiydi; login va parollar topshirish kanalida beriladi (docs/OPEN_QUESTIONS.md #25). Akkauntlar faqat demo/portfolio ko'rigi uchun.

- Bosqichlar rejasi: `docs/STAGES.md` · Qarorlar: `docs/decisions.md` · O'zgarishlar: `CHANGELOG.md`
- Talablar: `docs/PRD.md` · Arxitektura: `docs/ARCHITECTURE.md` · Tadqiqot: `docs/RESEARCH.md`

## Nima qila oladi (docs/PRD.md §5)

- Do'kon topish: kategoriya, qavat yoki lotin/kirill qidiruv.
- Interaktiv qavat xaritasi (inline SVG + svg-pan-zoom), tanlangan do'kon rang bilan ajraladi.
- Do'kon kartochkasi: mahsulot/narx ro'yxati, ish vaqti, telefon, Telegram.
- Aksiyalar bo'limi: muddati o'tganlari avtomatik yashiriladi.
- Ijarachi kabineti: o'z do'koni, mahsulot/narx va aksiya taklifi (admin tasdig'i bilan).
- Admin panel: do'konlar, qavatlar, kategoriyalar, aksiyalar, moderatsiya, rollar, audit jurnali.
- Analitika: 6 voqea (qidiruv, kartochka, aloqa, aksiya, xarita, qavat) — kun/hafta/oy.
- Ikki til: o'zbek (lotin, standart) va rus; 2FA admin rollarga.

---

# Part 2: for engineers

## How it fits together

- `app/` — Next.js 16 App Router: ommaviy sahifalar (`/`, `/dokonlar`, `/dokonlar/[slug]`, `/xarita`, `/aksiyalar`, `/login`), `/api/events`, `/api/suggest`, himoyalangan `/admin` (CRUD, foydalanuvchilar) va `/kabinet` (ijarachi)
- `lib/` — Supabase clientlari, i18n lug'atlari, `translit.ts`, `search.ts`, `map.ts`, `promos.ts`, `auth.ts` + `auth/` (sessiya, actionlar), `admin/` (validatsiya, audit, so'rovlar, actionlar)
- `proxy.ts` — Next.js 16 Proxy: Supabase sessiya cookie'sini yangilaydi
- `supabase/migrations/` — sxema + RLS; `supabase/seed.sql` + `supabase/seed_more.sql` — demo ma'lumot
- Batafsil: `docs/ARCHITECTURE.md` · Dizayn qoidalari: `docs/DESIGN.md`

## Run it locally

```bash
npm install
cp .env.example .env   # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, DEMO_PASSWORD
npm run dev            # http://localhost:3000
node scripts/seed_users.mjs   # 4 demo akkaunt (parol DEMO_PASSWORD dan)
```

Baza: Supabase Dashboard → SQL Editor'da `supabase/migrations/20261219000001_init.sql`, `20261219000002_grants.sql`, `supabase/seed.sql`, `supabase/seed_more.sql` ni ketma-ket ishga tushiring.

Tekshiruvlar: `npm test` (Vitest, 42 test) · `npm run check:rls` (22 RLS tekshiruvi) · `npm run lint` · `npx tsc --noEmit` · `npm run build`.

## Deploy

`docs/DEPLOY.md` — Faza 5 da yoziladi (rollback qadamlari bilan).

## Docs

[PRD](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN.md) · [Stages](docs/STAGES.md) · [Decisions](docs/decisions.md) · [Research](docs/RESEARCH.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
