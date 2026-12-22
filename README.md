<h1 align="center">newmall</h1>

<p align="center">
  Savdo markazi uchun onlayn portal: do'kon katalogi, interaktiv qavat xaritasi, aksiyalar, admin panel va ijarachi kabineti.<br>
  <sub>Version 0.2.0 · Web · Next.js 16, Supabase (Postgres), Vercel</sub>
</p>

<p align="center"><b>Live demo:</b> Faza 5 da qo'shiladi · <a href="#part-2-for-engineers">For engineers</a></p>

---

# Part 1: the product

## Savdo markazida kerakli do'konni topish qiyin

Xaridor kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq, qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiyalar xaridorga yetib bormaydi. Ma'muriyatda tashrif va qidiruv statistikasi yo'q, ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq.

**newmall** — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor do'konni 3 ta bosishdan ko'p bo'lmagan qadamda topadi, qavat xaritasida joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kabinetdan kontentni yangilaydi; admin moderatsiya qiladi va statistikani ko'radi.

## Holat: Faza 4 (Build) — Stage 1 (0.1.0) va Stage 2 (0.2.0) tayyor

Ishlayotgan qism — ommaviy sayt: katalog va qidiruv, do'kon kartochkasi, interaktiv qavat xaritasi, aksiyalar, ikki til. Stage 3 (0.3.0) boshlangan: auth poydevori (login/logout, sessiya, demo akkauntlar) tayyor; keyingi qadamlar — rol darvozalari, admin panel va ijarachi kabineti. Keyin: analitika (0.4.0), xavfsizlik (0.5.0), deploy (1.0.0).

### Demo akkauntlar

`node scripts/seed_users.mjs` orqali yaratiladi (Supabase Auth Admin API, idempotent). Umumiy demo parol: `Newmall#2026` (boshqa parol uchun `DEMO_PASSWORD` env bering).

| Email | Rol | Do'konlar |
|---|---|---|
| `superadmin@newmall.uz` | superadmin | — |
| `content@newmall.uz` | content_manager | — |
| `tenant1@newmall.uz` | tenant | nur-moda, zilola-libos, malika-boutique |
| `tenant2@newmall.uz` | tenant | choyxona-kafe |

Bu akkauntlar faqat demo/portfolio ko'rigi uchun — haqiqiy ishlatishdan oldin o'chiring yoki parolni almashtiring.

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

- `app/` — Next.js 16 App Router: ommaviy sahifalar (`/`, `/dokonlar`, `/dokonlar/[slug]`, `/xarita`, `/aksiyalar`), `/api/events`, `/api/suggest`; `/admin` va `/kabinet` Stage 3–4 da qo'shiladi
- `lib/` — Supabase clientlari, i18n lug'atlari, `translit.ts`, `search.ts`, `map.ts`, `promos.ts`
- `supabase/migrations/` — sxema + RLS; `supabase/seed.sql` + `supabase/seed_more.sql` — demo ma'lumot
- Batafsil: `docs/ARCHITECTURE.md`

## Run it locally

```bash
npm install
cp .env.example .env   # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm run dev            # http://localhost:3000
```

Baza: Supabase Dashboard → SQL Editor'da `supabase/migrations/20261219000001_init.sql`, `20261219000002_grants.sql`, `supabase/seed.sql`, `supabase/seed_more.sql` ni ketma-ket ishga tushiring.

Tekshiruvlar: `npm test` (Vitest) · `npm run lint` · `npx tsc --noEmit` · `npm run build`.

## Deploy

`docs/DEPLOY.md` — Faza 5 da yoziladi (rollback qadamlari bilan).

## Docs

[PRD](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Stages](docs/STAGES.md) · [Decisions](docs/decisions.md) · [Research](docs/RESEARCH.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
