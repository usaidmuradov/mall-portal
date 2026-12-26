# Ochiq savollar va kutilayotgan qarorlar

> Loyiha to'xtab qolmasligi uchun AI ba'zan biror narsani **taxmin qiladi**. Bu taxminlar yo'qolmasligi kerak:
> har biri shu yerga yoziladi, kim hal qilishi kerakligi bilan — **buyurtmachi** (stakeholder) yoki **dasturchi** (siz).
> Qaror qabul qilingach: holat `hal qilindi`, javob yoziladi va qaror `decisions.md` ga ko'chiriladi.

| # | Savol | Kim hal qiladi | Hozircha nima taxmin qilindi | Nega muhim | Holat | Javob |
|---|---|---|---|---|---|---|
| 1 | Savdo markazining rasmiy nomi, logotipi, brendbuk va ranglari? | buyurtmachi | `newmall` nomi va oddiy demo logotip (dasturchi qarori, 2026-12-18) | Nom va brend butun dizaynga ta'sir qiladi | ochiq | — |
| 2 | Qavatlar soni, do'konlar reyestri va qavat rejalari (DWG/PDF)? | buyurtmachi | Demo: 4 qavat, 30 do'kon, 9 kategoriya (8 + Boshqa); qavat rejalari SVG da o'zimiz chizamiz | Xarita va katalog hajmi shunga bog'liq | ochiq | Dasturchi demo hajmni tanladi: 4 qavat, 30 do'kon, 9 kategoriya (8 + Boshqa) (2026-12-18) |
| 3 | Haqiqiy fotosuratlar va dron video bormi? | buyurtmachi | Demo vizuallar (placeholder); video o'rniga statik banner | Bosh sahifaning premium ko'rinishi | ochiq | — |
| 4 | Rasmiy domen va hosting kim nazoratida? | buyurtmachi | Bepul hosting va vaqtinchalik manzil (Faza 5 da tanlanadi) | Jonli havola va deploy | ochiq | — |
| 5 | Kontent uchun mas'ul kim va moderatsiya tartibi qanday? | buyurtmachi | Ijarachi kiritadi → admin tasdiqlaydi → ommaga chiqadi; o'zgarishlar jurnali saqlanadi (TZ §5) | Noto'g'ri ma'lumot ommaga chiqmasligi kerak | ochiq | — |
| 6 | Byudjet chegarasi va rasmiy ishga tushirish sanasi? | buyurtmachi | Byudjet: bepul/xarajatsiz; muddat: topshiriq sanasi 2026-12-27 (demo) | Scope va hosting tanlovi | ochiq | — |
| 7 | Kelajakdagi onlayn savdoda (marketplace) sotuvchi kim bo'ladi? | buyurtmachi | MVP ga kirmaydi (2/3-bosqich) | MVP chegarasi | ochiq | — |
| 8 | Telegram bot MVP ga kiradimi? | dasturchi | Yo'q — keyingi bosqichga qoldirildi | 9 kunlik muddat va scope | hal qilindi | "telegram bot keyingi bosqich" (2026-12-18) |
| 9 | Ijarachi kontenti qaysi kanal orqali? | dasturchi | Veb-kabinet, admin tasdig'i bilan | MVP arxitekturasi | hal qilindi | "web orqali" (2026-12-18) |
| 10 | Qaysi tillar va qidiruv qanday? | dasturchi | O'zbek (lotin + kirill qidiruv) va rus, to'liq interfeys | Kontent va UI hajmi | hal qilindi | "ikkala til va qidiruvda kirill uchun ham" (2026-12-18) |
| 11 | Admin panel rollari MVP da qaysilar? | dasturchi | MVP: superadmin, kontent-menejer, ijarachi; analitik roli 2-bosqichga qoldirildi | Ruxsatlar modeli | hal qilindi | "3. keyingi qoldiriladi" (2026-12-18) |
| 12 | Analitika MVP da qaysi ko'rsatkichlarni yig'adi? | dasturchi | Minimal voqealar (search, store_card_view, contact_click, promo_view, map_open, floor_switch) + kun/hafta/oy hisobot — RESEARCH.md §2.3 | Dashboard hajmi | hal qilindi | D1/D4 tasdiqlandi (2026-12-18) |
| 13 | Muvaffaqiyat mezoni ("tayyor" ta'rifi)? | dasturchi | PRD §2 dagi 7 mezon — RESEARCH.md §1, §5 | "Tayyor" mezoni | hal qilindi | D1 tasdiqlandi (2026-12-18) |
| 14 | Demo kategoriya ro'yxati? | dasturchi | 9 ta: 8 ta maxsus + "Boshqa" | Demo ma'lumot izchilligi | hal qilindi | D3 tasdiqlandi: 8 ta + «Boshqa» = 9 (2026-12-18) |
| 15 | Dizayn yo'nalishi: uslub, ranglar, logo? | dasturchi | Minimalistik premium; ranglar qo'shimcha research — #22; demo logotip — RESEARCH.md §1, §2.5, §5 | Butun UI va brend | hal qilindi | D2 tasdiqlandi; rang tanlovi #22 da (2026-12-18) |
| 16 | Ijarachi kontenti moderatsiya tartibi? | dasturchi | Ijarachi kiritadi → admin tasdiqlaydi yoki rad etadi (sabab bilan) → tasdiqlangan ommaga chiqadi | Kontent sifati va xavfsizlik | hal qilindi | "2. ha" (2026-12-18) |
| 17 | Interaktiv qavat xaritasi qanday quriladi? | dasturchi | Inline SVG polygonlar + svg-pan-zoom (zaxira: Leaflet CRS.Simple); telefon, planshet va kompyuterda (TZ §2, §6, §8) — RESEARCH.md §2.1 | Eng qiyin qism | hal qilindi | D5 tasdiqlandi (2026-12-18) |
| 18 | Stack: frontend/backend/DB? | dasturchi | Next.js (App Router) + Supabase (Postgres+Auth+Storage+RLS) — RESEARCH.md §3 | Arxitektura | hal qilindi | D6 tasdiqlandi (2026-12-18) |
| 19 | Hosting qaysi bo'ladi? | dasturchi | Vercel Hobby (bepul limitlar demo uchun yetarli) — RESEARCH.md §3.3 | Jonli havola | hal qilindi | D7 tasdiqlandi: Vercel Hobby (2026-12-18) |
| 20 | Auth (autentifikatsiya) va 2FA? | dasturchi | Supabase Auth (email+parol, rollar, RLS); 2FA (TOTP) — MVP ga kiradi — RESEARCH.md §3.2 | Xavfsizlik | hal qilindi | D9 tasdiqlandi: 2FA keyinga qoldirilmaydi (2026-12-18) |
| 21 | Lotin/kirill qidiruv qanday? | dasturchi | Normallashtirish + kirill→lotin mapping jadvali + ILIKE/trigram — RESEARCH.md §2.2 | Qidiruv sifati | hal qilindi | D8 tasdiqlandi (2026-12-18) |
| 22 | Dizayn aksent rangi qaysi bo'ladi? | dasturchi | Tanlandi: (B) ko'k #0B57D0 (5.95:1) + #F7F7F5 fon + #111111 matn — RESEARCH.md §2.5 | Brend va kontrast | hal qilindi | "kok rangni tanlayman" (2026-12-18) |
| 23 | Ijarachi akkauntlari qanday yaratiladi? | dasturchi | Admin taklifnomasi (email) orqali: admin → email → Supabase invite → ijarachi parol o'rnatadi — RESEARCH.md §2.6 | Foydalanuvchi qulayligi | hal qilindi | Research + sayt foydalanuvchisi uchun qulay usul (2026-12-18) |
| 24 | Demo do'kon nomlari qanday bo'ladi? | dasturchi | O'zbekcha o'ylab topilgan nomlar | Demo ma'lumot | hal qilindi | "o'zbekcha nomlar" (2026-12-18) |
| 25 | Demo akkauntlarning login/parollari qayerda ko'rsatiladi? (README da emas) | dasturchi | Variant 1 tanlandi: faqat topshirish kanalida (SUBMISSION) beriladi; sayt va repo toza; demo hisoblar seed orqali, parollar env dan (kodda emas). Demo hisoblar: superadmin, kontent-menejer, 2 ijarachi | Demo imkoniyatini ko'rsatish; real loyihaga o'xshashlik va xavfsizlik | hal qilindi | "1-variant menga maqul va tastiqlayman" (2026-12-19) |
| 26 | Supabase va Vercel hisoblari tayyormi (Stage 1 uchun Supabase loyihasi kerak)? | dasturchi | Ochilgan: Supabase ulanishi HTTP 200; Vercel loyihasi deploy qilingan (kod hali yo'q — 404 kutilgan); .env va Vercel env kiritilgan | Stage 1 uchun DB kerak | hal qilindi | "vercel da va supabase da akkauntlar ochildi va belgilangan vazifalar bajarildi" (2026-12-19) |
| 27 | 2FA qaysi rollarga majburiy? | dasturchi | Superadmin + kontent-menejer (admin rollar); ijarachilarga shart emas | Xavfsizlik siyosati | hal qilindi | "tastiqlayman" (2026-12-19) |
| 28 | Savdo markazining rasmiy manzili, telefoni, Telegram kanali va ish vaqti? | dasturchi | Demo: «Toshkent sh., Chilonzor tumani, Bunyodkor shoh ko'chasi 12», +998 71 200 00 00, @newmall_demo, har kuni 10:00–22:00 (ASSUMPTION-18) | Footer, bosh sahifa va aloqa bo'limi | hal qilindi | "aloqa malumotlarini tastiqlayman" (dasturchi, 2026-12-19) |
| 29 | Xaridorlar uchun akkaunt (ro'yxatdan o'tish, sevimli do'konlar) kerakmi? | buyurtmachi | MVP: yo'q — xaridor ro'yxatdan o'tmaydi; kirish faqat xodimlar (admin panel) va ijarachilar (kabinet) uchun (TZ/PRD) | Ro'yxatdan o'tish oqimi va shaxsiy ma'lumot | ochiq | — |
| 30 | 6.6 kirish nuqtasi filtri: 1-qavatda standart «Kirish» mi yoki «Lift» mi? | dasturchi | 1-qavatda «Kirish», 2–4-qavatlarda «Lift» (ASSUMPTION A-1, `docs/DESIGN_6.6.md` §3.3) | Yo'l chizig'i qayerdan boshlanishi | hal qilindi | «1-qavat kirish orqali, lekin filtr orqali lift, zina, eskalatorlarni ham tanlash mumkin bo'lsin» (dasturchi, 2026-12-26) |
| 31 | 6.6 QR to'plami: `entrance-f1` + har qavatda `lift`/`escalator` (9 ta) yetarlimi yoki `stairs` QR ham kerakmi? | dasturchi | 9 ta QR (zinapoya 2 ta bo'lgani uchun kirmaydi) | QR demo sahifasi | hal qilindi | «yetarli» (dasturchi, 2026-12-26) |
| 32 | 6.6 katalog kartochkasidagi xarita havolasi: qavat-chipini bosiladigan qilish yetarlimi yoki alohida «Xarita» pill kerakmi? | dasturchi | Qavat-chip havola bo'ladi (pin ikonka bilan) | Katalog kartasi dizayni | hal qilindi | «taklifing bo'yicha» (dasturchi, 2026-12-26) |
| 33 | 6.6 `/qr` sahifasi: footer'da «QR demo» havolasi qo'yilsinmi? | dasturchi | Footer «Aloqa» ustunida havola bor | Baholovchi sahifani topishi | hal qilindi | «taklifing bo'yicha» (dasturchi, 2026-12-26) |
