# Topshirish

**Muddat:** intensivdan keyin **1–2 hafta**.

## Topshirishdan oldin tekshiring
- [ ] Repo **public**
- [ ] `README.md`: loyiha haqida, jonli havola, skrinshotlar, ishga tushirish yo'riqnomasi
- [ ] Sayt ishlaydi (jonli havola)
- [ ] Dizayn havolasi (Figma, skrinshotlar yoki `docs/design/`)
- [ ] `docs/`: PRD, OPEN_QUESTIONS, ARCHITECTURE, STAGES, `decisions.md` (kamida 3 ta qaror)
- [ ] `VERSION`, `CHANGELOG.md` va git teglar (`v0.1.0`, `v0.2.0`, ...)
- [ ] `ai-log/raw/` va `ai-log/sessions/` — barcha promptlar, hech narsa o'chirilmagan
- [ ] `ai-log/LEARNING.md`, `ai-log/PROGRESS.md` (`osish` buyrug'i) va `ai-log/COSTS.md` (jami vaqt va narx)
- [ ] `PORTFOLIO.md` — o'z so'zlaringiz bilan
- [ ] `python3 scripts/docs_check.py` → OK
- [ ] Repoda hech qanday parol, API kalit yoki `.env` yo'q

## Demo / tekshiruvchi uchun eslatmalar

- **Admin 2FA (TOTP) majburiy:** `superadmin@newmall.uz` va `content@newmall.uz` login+paroldan keyin `/2fa` sahifasiga tushadi — QR kod va «Maxfiy kalit» chiqadi. Kirish uchun 6 xonali kod kerak; kodni olishning 3 yo'li bor (ilova o'rnatish shart emas):
  1. authenticator ilovasi (Ente Auth, Google Authenticator, Aegis, 2FAS, Microsoft Authenticator) — QR ni skanerlang yoki kalitni qo'lda kiriting;
  2. brauzer TOTP generatori — `/2fa` dagi «Maxfiy kalit» ostidagi «Ochish» havolasi generatorni kalit bilan birga ochadi va joriy kodni ko'rsatadi (qo'lda: `https://totp.danhersam.com` → «Your Secret Key»); sahifa kalitni saqlamaydi — tabni yopmang yoki kalitni saqlab qo'ying (yo'qolsa, `reset_mfa`);
  3. loyiha papkasida terminal: `node scripts/totp.mjs <kalit>` (kalit — `/2fa` dagi «Maxfiy kalit») — skript joriy kodni chiqaradi.
  Kod maydonini bo'sh qoldirib «Tasdiqlash» bosilsa «Kod noto'g'ri yoki muddati o'tgan» chiqadi — bu normal, kod kiritilishi shart. Ijarachi akkauntlari 2FA siz kiradi.
- **`scripts/totp.mjs` nima?** Faqat demo/baholovchi uchun yordamchi (RFC 6238): `node scripts/totp.mjs <kalit | otpauth://…>`. U **hech qanday sirni saqlamaydi** (kalitni foydalanuvchi o'zi kiritadi), ilova kodi (server yoki brauzer) tomonidan **ishlatilmaydi** va real ishga chiqarishdan oldin olib tashlanadi. 2FA Supabase MFA orqali ishlaydi.
- **Kirishdan oldin faktorlarni tozalash:** admin panelni tekshirishdan oldin `node scripts/reset_mfa.mjs superadmin@newmall.uz` va `node scripts/reset_mfa.mjs content@newmall.uz` ni ishga tushiring — shunda tekshiruvchi `/2fa` dagi yangi QR/kalitni ko'radi (aks holda kod ishlab chiquvchining telefonidagi ilovada bo'ladi). Agar `/2fa` da QR/kalit o'rniga faqat «Kodni kiriting» chiqsa — akkauntda tasdiqlangan faktor bor: `reset_mfa` ni yana ishga tushiring. Admin parol kiritib 2FA ni tugatmaguncha sarlavhada «2FA ni yakunlash» va «Chiqish» turadi (ism, rol va «Boshqaruv» faqat 2FA dan keyin ko'rinadi).
- **Rate limiting:** `/api/events` — daqiqada 30 so'rov/IP; login — 10 urinish/10 daqiqa (IP+email); `/api/suggest` — daqiqada 60 so'rov/IP. Doimiy hisoblagich `rate_limits` jadvalida (`hit_rate_limit()` SQL funksiyasi, faqat service-role); baza funksiyasi bo'lmasa in-memory zaxira ishlaydi. `node scripts/check_rls.mjs` jadval/funksiya huquqlarini ham tekshiradi.
- **CSV import:** `/admin/import` — do'konlar va mahsulotlarni CSV dan yuklash (namunalar `supabase/import_samples/`). Avval hamma qator tekshiriladi; bitta xato bo'lsa hech narsa yozilmaydi va qator raqami bilan xabar chiqadi.

## Qanday yuboriladi
Shablon repo'sida yangi issue oching: **[Topshiriq yuborish](https://github.com/mohirdev-intensive/ai-era-junior-template/issues/new?template=submission.yml)**
va formani to'ldiring (repo, sayt, dizayn havolalari, qisqa xulosa).

**Demo kirish:** parollar repo'ga yozilmaydi (OPEN_QUESTIONS #25) — ularni shu issue matniga «Demo kirish» bloki sifatida qo'shing: 4 ta email (`superadmin@newmall.uz`, `content@newmall.uz`, `tenant1@newmall.uz`, `tenant2@newmall.uz`) + bitta parol (`DEMO_PASSWORD` qiymati) + 2FA eslatmasi (`/2fa` dagi «Ochish» havolasi). Boshqa rasmiy kanal (Telegram va h.k.) hujjatlarda ko'rsatilmagan — kurator boshqacha aytmasa, issue matni yetarli.

Eng yaxshi ishlar mualliflari Mohirdev jamoasiga suhbatga taklif qilinishi mumkin.
