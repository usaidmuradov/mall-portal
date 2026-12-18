# 01 — Buyurtmachi talablari va 1-tur qarorlari

- **Sana:** 2026-12-18
- **Manbalar:** `projects/mall-portal/inputs/transcripts/01–03`, `inputs/tz/TZ_UZ_RU.md` (v1.0, 23.11.2026)
- **Ishtirokchilar:** dasturchi + AI mentor

## Buyurtmachi nima istayapti (xulosa)

- Savdo markazi uchun zamonaviy, minimalistik, premium veb-sayt — "raqamli vitrina" va navigatsiya; kirganda ko'zni chalg'itmaydigan, qulay (3-ovozli xabar).
- Qavatlar bo'yicha interaktiv xarita: do'kon yoki kategoriya tanlanganda qaysi qavatda va qayerda joylashgani rang bilan ajralib turadi (1-ovozli xabar).
- Kategoriyalar (erkaklar, ayollar, bolalar kiyimi, poyabzal, kosmetika va boshqalar) va tez qidiruv: nom, kategoriya, qavat, kalit so'z; natija xaritaga bog'langan (1- va 2-ovozli xabarlar).
- Do'kon kartochkasi: nomi, qavati, joylashuvi, mahsulot turlari, rasmlar, ish vaqti, telefon, Telegram (2-ovozli xabar, TZ §2–3).
- Aksiyalar/chegirmalar bo'limi: muddati, sharti, qaysi do'konga tegishli; muddati o'tgan aksiya ko'rinmaydi (2-ovozli xabar, TZ §3).
- Ijarachi o'z mahsuloti, narxi va aksiyasini yangilay oladi; admin tasdiqlagach ommaga chiqadi (2-ovozli xabar, TZ §5).
- Telegram bot: do'kon qidirish, xarita, aksiyalar, biz haqimizda, manzil/ish vaqti, aloqa, til; sayt bilan bitta baza (TZ §4).
- Admin panel: do'konlar, qavatlar, aksiyalar, rollar, moderatsiya, o'zgarishlar jurnali (TZ §3, §5).
- Analitika: tashriflar, qidiruvlar, kartochka ko'rishlar, aloqa bosishlar — kun/hafta/oy (TZ §3).
- Texnik: mobile-first (avval mobil), o'zbek (lotin + kirill qidiruv) va rus tillari, SEO, Lighthouse mobile ≥80, HTTPS, 2FA adminlarga, rate limiting, audit log, CSV/Excel import (TZ §6–8).
- Foto va dron video: bizda yo'q → demo vizuallar (ASSUMPTION).
- Kelajak (MVP dan tashqari): marketplace, QR navigatsiya, to'lovlar (Click/Payme), loyalty, CRM/POS (TZ §9).

## Noaniq / qarama-qarshi joylar

- TZ §III: qavatlar soni, do'konlar ro'yxati, qavat rejalari (DWG/PDF), nom/logo/brendbuk, rasmlar, byudjet, ishga tushirish sanasi, kontent mas'uli — berilmagan → `docs/OPEN_QUESTIONS.md`.
- Savdo markazi nomi `[...]` — o'ylab topilgan nom kerak.
- Ijarachi kontenti: TZ bir joyda "bot orqali", boshqa joyda "kabinet" deydi — 1-turda hal qilindi: veb-kabinet.
- TZ dagi stack (Next.js/React, PostgreSQL, SVG) — taklif, majburiy emas; Faza 2 da tekshiriladi.
- TZ muddati 4–7 hafta, bizda 9 kun — scope ongli tanlanadi (MVP prioriteti bo'yicha, "vaqt kam" deb emas).

## Dasturchining 1-tur javoblari (2026-12-18)

1. **Nom:** `newmall`.
2. **Foydalanuvchi prioriteti:** birinchi navbatda xaridor; admin panel ham kerak.
3. **Demo ma'lumot:** 4 qavat, 30 do'kon, 8 kategoriya.
4. **MVP chegarasi:** Telegram bot keyingi bosqichga; qolgan modullar MVP ga kiradi.
5. **Ijarachi kontenti:** veb-kabinet orqali (bot emas).
6. **Tillar:** o'zbek va rus; qidiruv lotin va kirill yozuvida ishlaydi.

## Qabul qilingan qarorlar

- `docs/decisions.md`: MVP scope (bot — 2-bosqich), ijarachi veb-kabineti + moderatsiya, demo ma'lumot va vaqtinchalik brend.
- `docs/PRD.md` v0.1 qoralamasi shular asosida yozildi.

## 2-tur savollari va javoblari (2026-12-18)

| # | Savol | Javob |
|---|---|---|
| 1 | Muvaffaqiyat mezonlari? | Faza 2 research orqali: odatda bunday saytlar qanday ishlashini aniqlash |
| 2 | Moderatsiya tartibi (ijarachi → admin → nashr)? | Ha |
| 3 | MVP rollari? | Analitik roli keyingi bosqichga; superadmin, kontent-menejer, ijarachi MVP da |
| 4 | Analitika chuqurligi? | Keyingi fazaga qoldirildi (chuqurlik keyinroq aniqlanadi) |
| 5 | Dizayn yo'nalishi? | Faza 2 research orqali |
| 6 | Demo 8 kategoriya? | Faza 2 research orqali |

**Faza 2 ga qoldirilgan qarorlar:** muvaffaqiyat mezonlari, dizayn yo'nalishi, demo kategoriyalar ro'yxati, analitika ko'rsatkichlari chuqurligi — bular `docs/RESEARCH.md` natijalari asosida aniqlanadi (dasturchi qarori, 2026-12-18).
