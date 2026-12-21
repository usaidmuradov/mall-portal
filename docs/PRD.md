# PRD — Product Requirements Document

> Faza 1 da birinchi versiya (nima va nega), Faza 3 da batafsil versiya.
> Stakeholder hal qilishi kerak bo'lgan savollar → `OPEN_QUESTIONS.md`. Taxminlar **ASSUMPTION** deb belgilanadi.

- **Versiya:** 0.2 · **Sana:** 2026-12-19 · **Holat:** Faza 3 — batafsil PRD (dasturchi tasdig'i kutilmoqda)

## 1. Muammo

Yirik savdo markazi xaridorlari kerakli do'konni qiyin topadi: do'konlar ro'yxati va joylashuvi tarqoq (ijtimoiy tarmoqlar, bannerlar, og'zaki so'rash), qaysi do'kon qaysi qavatda ekani ma'lum emas, aksiya va chegirmalar xaridorga yetib bormaydi. Ma'muriyat va marketingda tashrif, qidiruv va qiziqish bo'yicha aniq ma'lumot yo'q; ijarachilar o'z ma'lumotini yangilash uchun umumiy kanalga bog'liq. Hozircha yechim — og'zaki so'rash yoki tarqoq ijtimoiy tarmoq sahifalari.

## 2. Maqsad va muvaffaqiyat mezonlari

Maqsad — savdo markazining raqamli vitrinasi va navigatsiyasi: xaridor kerakli do'konni 2–3 bosishda topadi, xaritada joylashuvini ko'radi, aksiyalardan xabardor bo'ladi; ijarachi kontentni o'zi yangilaydi; ma'muriyat kontentni boshqaradi va statistikani ko'radi.

Muvaffaqiyat mezonlari (tasdiqlandi — Faza 2 research asosida, dasturchi 2026-12-18):
- Xaridor istalgan do'konni ≤3 bosishda topadi (qidiruv yoki kategoriya → kartochka/xarita).
- 30 ta demo do'konning kartochkasi to'liq (foto, tavsif, ish vaqti, kontakt).
- Xarita 360 px mobil ekranda bosinga to'g'ri javob beradi.
- Qidiruv lotin va kirill yozuvida bir xil natija beradi.
- Muddati o'tgan aksiya avtomatik yashiriladi.
- Lighthouse mobile Performance ≥80 (TZ §8).
- Interfeys o'zbek va rus tillarida to'liq.

## 3. Foydalanuvchilar (personas)

| Rol | Kim | Asosiy ehtiyoj |
|---|---|---|
| Xaridor (asosiy) | savdo markaziga keluvchi tashrif buyuruvchi | kerakli do'konni tez topish, xaritada joylashuvni ko'rish, aksiya va kontaktni bilish |
| Admin (superadmin / kontent-menejer) | savdo markazi xodimi | do'kon, qavat, aksiya kontentini boshqarish, ijarachi takliflarini moderatsiya qilish |
| Ijarachi | do'kon egasi yoki mas'uli | o'z do'koni kartochkasi, mahsulot/narx va aksiyasini veb-kabinet orqali yangilash |
| Marketing / analitik | savdo markazi marketingsi | tashrif, qidiruv va qiziqish statistikasi; MVP da hisobotni superadmin ko'radi, alohida "analitik" roli 2-bosqichda |

## 4. Asosiy foydalanish ssenariylari (user stories)

- Men xaridor sifatida kategoriyani tanlab, shu yo'nalishdagi do'konlar ro'yxatini ko'rmoqchiman, chunki kerakli do'konni tez topishim kerak.
- Men xaridor sifatida do'konni tanlaganda xaritada uning qavati va joylashuvini rang bilan ko'rmoqchiman.
- Men xaridor sifatida nom yoki kalit so'z bo'yicha qidirmoqchiman (lotin yoki kirill), natijani xaritada ko'rmoqchiman.
- Men xaridor sifatida do'kon kartochkasida mahsulot turlari, ish vaqti, telefon va Telegram havolasini ko'rmoqchiman va bir bosishda bog'lanmoqchiman.
- Men xaridor sifatida aksiyalar bo'limida faqat amaldagi chegirmalarni ko'rmoqchiman.
- Men ijarachi sifatida o'z do'konimning ma'lumotlari, mahsulot/narx va aksiyasini veb-kabinet orqali yangilamoqchiman; o'zgarish admin tasdiqlagach ommaga chiqadi.
- Men admin sifatida do'konlar, qavatlar, kategoriyalar va aksiyalarni tahrirlashim, ijarachi takliflarini tasdiqlash yoki rad etishim kerak.
- Men marketing/analitik sifatida tashrif, qidiruv, kartochka ko'rish va aloqa bosishlarini kun/hafta/oy kesimida ko'rmoqchiman.
- Men ijarachi sifatida o'z do'konimning mahsulot va narxlarini kabinetda yangilab, tasdiqqa yubormoqchiman (narx — alohida maydon).
- Men kontent-menejer sifatida ijarachilar takliflarini ko'rib chiqib tasdiqlash yoki sabab bilan rad etishim kerak.

## 5. Funksional talablar

| ID | Talab | Muhimlik (Must/Should/Could) |
|---|---|---|
| F1 | Bosh sahifa: banner, ish vaqti, manzil, aloqa, qidiruv, amaldagi aksiyalar; asosiy ma'lumot 2–3 bosishda ochiladi | Must |
| F2 | Do'konlar katalogi: nom, kategoriya, qavat va kalit so'z bo'yicha qidiruv/filtr; natija xaritaga bog'langan | Must |
| F3 | Interaktiv xarita: 4 qavat, SVG zonalar, qavat almashtirish, tanlangan do'konni rang bilan ajratish, zoom/pan; mobilda bosinga to'g'ri javob | Must |
| F4 | Do'kon kartochkasi: foto, tavsif, mahsulot/narx ro'yxati (nomi, narxi, mavjudligi), ish vaqti, telefon, Telegram, xaritadagi joylashuv | Must |
| F5 | Aksiyalar: nom, shart, muddat, do'kon, banner; muddati o'tganlari avtomatik ko'rinmaydi | Must |
| F6 | Admin panel: do'konlar, qavatlar, kategoriyalar, aksiyalar (CRUD — yaratish, o'qish, yangilash, o'chirish), moderatsiya (tasdiq/rad), analitika; foydalanuvchilar/rollar — faqat superadmin; o'zgarishlar jurnali (audit log) | Must |
| F7 | Ijarachi veb-kabineti: faqat o'z do'koni (1–3 ta); do'kon maydonlari, mahsulot/narx va aksiya taklifi; joylashuv (qavat/zona) faqat admin; admin (superadmin yoki kontent-menejer) tasdiqlaydi yoki rad etadi (sabab bilan); tasdiqlangan o'zgarish ommaga chiqadi | Must |
| F8 | Analitika: MVP da minimal to'plam — tashrif, qidiruv (nima qidirildi, natija topildimi), kartochka ko'rish, aloqa bosish, aksiya ko'rish; chuqurligi Faza 2 research / keyingi bosqichda aniqlanadi | Must |
| F9 | Tillar: standart — o'zbek (lotin), rus tiliga almashtirish; qidiruv lotin va kirillni tushunadi | Must |
| F10 | CSV/Excel import: do'konlar va kontentni jadval faylidan yuklash | Should |
| F11 | Admin rollar (superadmin, kontent-menejer) uchun 2FA (ikki bosqichli tasdiqlash; TOTP) — MVP ga kiradi | Must |
| F12 | Rate limiting (so'rovlar chegarasi) va kiritilgan ma'lumotni tekshirish | Must |

## 6. Nofunksional talablar

- Mobile-first: 360 px dan boshlab mobil, planshet va kompyuterda to'g'ri ishlash; asosiy brauzerlar.
- Tezlik: Lighthouse mobile Performance ≥80; Core Web Vitals monitoringi (TZ §8).
- SEO (qidiruv tizimlari uchun optimallashtirish): serverda render (SSR), meta teglar, sitemap, structured data.
- Accessibility (hamma uchun qulaylik): klaviatura va ekran o'qigich uchun asosiy qulayliklar.
- Xavfsizlik: HTTPS, RBAC (rolga asoslangan huquqlar), audit log, rate limiting, input validation, sirlar faqat `.env` da.
- Tillar: o'zbek (lotin) + rus; kirill yozuvidagi qidiruv ham ishlaydi.
- Ishonchlilik: kunlik backup (TZ §7) hosting imkoniyatiga qarab; mavjudlik maqsadi 99.5% (TZ §8).
- Sifat: muhim logika uchun testlar — qidiruv, filtr, qavat almashtirish, aksiya muddati, huquqlar.

## 7. Doiradan tashqari (Out of scope)

- Telegram bot va Telegram Mini App (TZ §4) — 2-bosqichga qoldirildi (`decisions.md`, 2026-12-18).
- Marketplace: savat, buyurtma, to'lov (Click/Payme), yetkazib berish — 2/3-bosqich.
- QR orqali "siz shu yerdasiz" navigatsiyasi — 2-bosqich.
- Loyalty (sodiqlik) dasturi, CRM/POS integratsiya — 3-bosqich.
- Tadbirlar taqvimi, savol-javob, fikr-mulohaza — 2-bosqich.
- Ijarachi uchun kengaytirilgan analitika — 2-bosqich.
- Haqiqiy foto/video, real do'konlar reyestri va qavat rejalari — demo ma'lumot ishlatiladi (ASSUMPTION-1, -3).
- Xaridor uchun ro'yxatdan o'tish — TZ §10 bo'yicha shart emas.

## 8. Ekranlar / sahifalar ro'yxati

**Ommaviy qism:**
- Bosh sahifa: banner, qidiruv, kategoriyalar, amaldagi aksiyalar, ish vaqti/manzil/aloqa, "xaritani ochish".
- Do'konlar (katalog): qidiruv, filtrlar (kategoriya, qavat), ro'yxat/kartochkalar.
- Xarita: qavat tanlash (1–4), SVG xarita, do'konni ajratish, do'kon kartochkasiga o'tish.
- Do'kon kartochkasi: foto, tavsif, mahsulot/narx ro'yxati, ish vaqti, telefon, Telegram, "xaritada ko'rish".
- Aksiyalar: amaldagi aksiyalar ro'yxati, har biri qaysi do'konga tegishli.
- Biz haqimizda / Manzil va ish vaqti / Aloqa (yoki bosh sahifadagi bo'limlar).
- 404.

**Admin panel:**
- Login; Dashboard (qisqa statistika).
- Do'konlar; Qavatlar va xarita zonalari; Kategoriyalar; Aksiyalar.
- Ijarachilar va foydalanuvchilar (rollar) — faqat superadmin.
- Moderatsiya navbati (ijarachi takliflari).
- O'zgarishlar jurnali (audit log).
- Analitika hisobotlari (kun/hafta/oy).

**Ijarachi kabineti:**
- Login; Mening do'konim; Mahsulot/narx; Aksiyalar; Taklif holati (tasdiqda / tasdiqlangan / rad etilgan).

## 9. Texnik yo'nalish (Faza 3 da to'ldiriladi)

Batafsil: `ARCHITECTURE.md` (arxitektura, ma'lumot modeli, oqimlar, xavfsizlik), `STAGES.md` (5 bosqich), `decisions.md`, `RESEARCH.md`. Stack (tasdiqlangan, 2026-12-18): Next.js 16 (App Router) + Supabase (Postgres, Auth, Storage, RLS) + Vercel Hobby; xarita — inline SVG polygonlar + svg-pan-zoom; qidiruv — normallashtirish + kirill→lotin mapping; analitika — 6 voqea; auth — Supabase Auth + rollar + 2FA (TOTP); ijarachi akkauntlari — admin taklifnomasi (email) orqali. Palitra: #F7F7F5, #111111, aksent #0B57D0. Faza 3 qo'shimlari: mahsulot/narx MVP da; standart til — o'zbek (lotin); 2 demo ijarachi akkaunti (parollar README da emas); o'rganish maqsadi — xavfsizlik.

## 10. Xavf va taxminlar

**Taxminlar (ASSUMPTION):**
- ASSUMPTION-1: Demo ma'lumot — 4 qavat, 30 do'kon, 9 kategoriya (8 ta maxsus + "Boshqa") (dasturchi qarori, 2026-12-18); real reyestr va qavat rejalari buyurtmachidan kutilmoqda (OPEN_QUESTIONS #2).
- ASSUMPTION-2: Nom `newmall`; logo, ranglar va brendbuk — demo (OPEN_QUESTIONS #1).
- ASSUMPTION-3: Foto va dron video o'rniga demo vizuallar (OPEN_QUESTIONS #3).
- ASSUMPTION-4: Ijarachi kontenti veb-kabinet orqali, admin moderatsiyasi bilan; ijarachi akkauntlari admin taklifnomasi (email) orqali yaratiladi (`RESEARCH.md` §2.6).
- ASSUMPTION-5: Tillar — o'zbek (lotin, qidiruv kirill bilan ham) va rus, to'liq interfeys.
- ASSUMPTION-6: Muvaffaqiyat mezonlari (2-bo'lim) — Faza 2 research asosida tasdiqlandi (dasturchi, 2026-12-18).
- ASSUMPTION-7: Rollar — superadmin, kontent-menejer, ijarachi; analitik roli 2-bosqichga qoldirildi; 2FA (TOTP) MVP ga kiradi (dasturchi tasdig'i, 2026-12-18).
- ASSUMPTION-8: Analitika ko'rsatkichlari — tasdiqlandi: search, store_card_view, contact_click, promo_view, map_open, floor_switch; kun/hafta/oy hisobot (dasturchi, 2026-12-18).
- ASSUMPTION-9: Demo kategoriyalar — tasdiqlandi (9 ta): erkaklar kiyimi, ayollar kiyimi, bolalar kiyimi, poyabzal, kosmetika va parfyumeriya, aksessuarlar, sport, kafe/oziq-ovqat, "Boshqa" (dasturchi, 2026-12-18). Demo do'kon nomlari — o'zbekcha o'ylab topilgan nomlar.
- ASSUMPTION-10: Hosting bepul, vaqtinchalik manzil; byudjet yo'q (Faza 5 da tanlanadi).
- ASSUMPTION-11: Dizayn yo'nalishi — 2026-12-18 da «minimalistik premium» (palitra: fon #F7F7F5, matn #111111, aksent ko'k #0B57D0; 60-30-10; kontrast 5.95:1 — RESEARCH.md §2.5; logo — demo) tasdiqlangan edi. 2026-12-21 da yangilandi — hozirgi uslub: **«monoxrom editorial»**: oq va qora bandlar (qora nav bandi, qora footer), kuchli tipografik ierarxiya (Inter Tight sarlavhalar + Inter matn + Geist Mono yorliqlar), scroll-reveal animatsiyalar (`Reveal` + CSS), monoxrom kartalar (gradient muqova + monogramma) va monoxrom xarita; aksent #0B57D0 faqat primary CTA / focus / tanlovda (palitraning o'zi saqlanadi). Sabab: birinchi UI oddiy MVP bo'lib ko'rindi — kontrast ritmi yo'q, tipografik ierarxiya sayoz, harakat yo'q, vizual material va detallar yo'q (dasturchi, 2026-12-21; RESEARCH.md §6; decisions.md 2026-12-21).
- ASSUMPTION-12: Mahsulot va narx MVP da — tasdiqlandi: mahsulot ro'yxati (nomi, narxi, mavjudligi) (dasturchi, 2026-12-19).
- ASSUMPTION-13: Rollar huquqi — superadmin: hammasi (foydalanuvchi/rollar faqat u); kontent-menejer: kontent + moderatsiya + analitika; ijarachi: faqat o'z do'koni; joylashuv (qavat/zona) faqat admin (dasturchi, 2026-12-19).
- ASSUMPTION-14: Standart til — o'zbek (lotin); rus tiliga almashtirish (dasturchi, 2026-12-19).
- ASSUMPTION-15: Analitika sahifasi superadmin va kontent-menejerga ko'rinadi (dasturchi, 2026-12-19).
- ASSUMPTION-16: Demo hisoblar: 2 ijarachi akkaunti (biri 2–3 do'konga ega) + 1 superadmin + 1 kontent-menejer; login/parollar README da emas — faqat topshirish kanalida (SUBMISSION); hisoblar seed orqali env dan yaratiladi (dasturchi qarori, 2026-12-19; OPEN_QUESTIONS #25 hal qilindi).
- ASSUMPTION-17: 2FA admin rollar (superadmin, kontent-menejer) uchun majburiy, ijarachilarga emas — tasdiqlandi (dasturchi, 2026-12-19).
- ASSUMPTION-18: Savdo markazining demo aloqa ma'lumotlari (footer va bosh sahifa uchun): manzil «Toshkent sh., Chilonzor tumani, Bunyodkor shoh ko'chasi 12», telefon +998 71 200 00 00, Telegram @newmall_demo, ish vaqti har kuni 10:00–22:00 (do'konlar `hours` maydoni bilan mos) — tasdiqlandi (dasturchi, 2026-12-19; OPEN_QUESTIONS #28 hal qilindi); haqiqiy ma'lumot buyurtmachidan kutilmoqda.
- ASSUMPTION-19: `promo_view` voqeasi aksiya kartasi foydalanuvchiga ko'ringanda (IntersectionObserver, sessiyada bir marta) yoziladi — ya'ni "ko'rish" (impression), bosish emas; `map_open` — xarita ochilganda bir marta, `floor_switch` — qavat almashtirilganda (payload `{floor}`) (dasturchi ruxsati bilan qabul qilindi, 2026-12-19).

**Xavflar:**
- 8 kunlik muddat (2026-12-27, 2026-12-19 dan) — scope ongli boshqariladi; Telegram bot keyingi bosqichga qoldirildi.
- Real kontent yo'q — demo ma'lumot bilan ishlanadi; keyin almashtirish oson bo'lishi kerak (seed).
- SVG xarita — eng qiyin qism; Faza 2 taklifi: inline SVG + svg-pan-zoom (`RESEARCH.md` §2.1).
- 2FA va audit log — MVP da minimal darajada, lekin rejalashtiriladi.
