<h1 align="center">newmall</h1>

<p align="center">
  Savdo markazi uchun onlayn portal: do'kon katalogi, interaktiv qavat xaritasi, aksiyalar, admin panel va ijarachi kabineti.<br>
  <sub>Version 0.0.0 · Web · Next.js 16, Supabase (Postgres), Vercel</sub>
</p>

<p align="center"><b>Live demo:</b> Faza 5 da qo'shiladi · <a href="#part-2-for-engineers">For engineers</a></p>

---

# Part 1: the product

## Savdo markazida kerakli do'konni topish qiyin

Xaridor kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq, qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiyalar xaridorga yetib bormaydi. Ma'muriyatda tashrif va qidiruv statistikasi yo'q, ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq.

**newmall** — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor do'konni 3 ta bosishdan ko'p bo'lmagan qadamda topadi, qavat xaritasida joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kabinetdan kontentni yangilaydi; admin moderatsiya qiladi va statistikani ko'radi.

## Holat: Faza 3 (Planning) — hujjatlar tayyor, ilova Stage 1 da boshlanadi

Ilova hali qurilmagan. Hozircha tayyor:
- `docs/PRD.md` (v0.2) — talablar
- `docs/RESEARCH.md` (v0.2) — bozor tadqiqoti (manbalar bilan)
- `docs/ARCHITECTURE.md` — arxitektura, ma'lumot modeli, oqimlar, xavfsizlik
- `docs/STAGES.md` — 5 bosqich: 0.1.0 → 0.5.0, keyin 1.0.0 deploy (Faza 5)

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

- `app/` — Next.js 16 App Router: ommaviy sahifalar, `/admin`, `/kabinet`, `/api/events` (Stage 1–4 da to'ldiriladi)
- `lib/` — Supabase clientlari, i18n lug'atlari, `translit.ts`, `search.ts`, `validation.ts`
- `supabase/migrations/` — sxema + RLS; `supabase/seed.sql` — demo ma'lumot
- Batafsil: `docs/ARCHITECTURE.md`

## Run it locally

Ilova Stage 1 da yaratiladi (Faza 4). Hozircha `.env.example` ni `.env` ga ko'chirib, qiymatlarni to'ldirish kifoya.

## Deploy

`docs/DEPLOY.md` — Faza 5 da yoziladi (rollback qadamlari bilan).

## Docs

[PRD](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Stages](docs/STAGES.md) · [Decisions](docs/decisions.md) · [Research](docs/RESEARCH.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
