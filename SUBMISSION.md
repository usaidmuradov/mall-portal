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

- **Admin 2FA (TOTP) majburiy:** `superadmin@newmall.uz` va `content@newmall.uz` birinchi kirishda `/2fa` sahifasiga tushadi — QR kod va «Maxfiy kalit» chiqadi. Bepul authenticator ilovasi (Ente Auth, Aegis, 2FAS, Authy, Microsoft Authenticator) bilan QR ni skanerlang yoki kalitni qo'lda kiriting, so'ng 6 xonali kodni yozing; keyingi kirishlarda faqat kod so'raladi. Ijarachi akkauntlari 2FA siz kiradi. **Authenticator ilova o'rnatish shart emas** — quyidagi `scripts/totp.mjs` yoki brauzerdagi TOTP generatori bilan kod olinadi.
- **Ilova shart emas: `scripts/totp.mjs`.** Bu faqat demo/baholovchi uchun yordamchi — authenticator ilovasi o'rnatmasdan `/2fa` dagi kalitdan joriy 6 xonali kodni hisoblab beradi (`node scripts/totp.mjs <kalit | otpauth://…>`, RFC 6238). U **hech qanday sirni saqlamaydi** (kalitni foydalanuvchi o'zi kiritadi), ilova kodi (server yoki brauzer) tomonidan **ishlatilmaydi** va real ishga chiqarishdan oldin olib tashlanadi. 2FA ning o'zi Supabase MFA orqali ishlaydi; kalit faqat foydalanuvchining authenticator ilovasida turadi.
- **Kirishdan oldin faktorlarni tozalash:** admin panelni tekshirishdan oldin `node scripts/reset_mfa.mjs superadmin@newmall.uz` va `node scripts/reset_mfa.mjs content@newmall.uz` ni ishga tushiring — shunda tekshiruvchi o'z ilovasida `/2fa` dagi yangi QR ni ulaydi (aks holda kod ishlab chiquvchining telefonidagi ilovada bo'ladi).
- **Rate limiting:** `/api/events` — daqiqada 30 so'rov/IP; login — 10 urinish/10 daqiqa (IP+email); `/api/suggest` — daqiqada 60 so'rov/IP. Doimiy hisoblagich `rate_limits` jadvalida (`hit_rate_limit()` SQL funksiyasi, faqat service-role); baza funksiyasi bo'lmasa in-memory zaxira ishlaydi. `node scripts/check_rls.mjs` jadval/funksiya huquqlarini ham tekshiradi.
- **CSV import:** `/admin/import` — do'konlar va mahsulotlarni CSV dan yuklash (namunalar `supabase/import_samples/`). Avval hamma qator tekshiriladi; bitta xato bo'lsa hech narsa yozilmaydi va qator raqami bilan xabar chiqadi.

## Qanday yuboriladi
Shablon repo'sida yangi issue oching: **[Topshiriq yuborish](https://github.com/mohirdev-intensive/ai-era-junior-template/issues/new?template=submission.yml)**
va formani to'ldiring (repo, sayt, dizayn havolalari, qisqa xulosa).

Eng yaxshi ishlar mualliflari Mohirdev jamoasiga suhbatga taklif qilinishi mumkin.
