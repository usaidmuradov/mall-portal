# Bilim bo'shliqlari jurnali (Learning log)

> AI siz so'ramagan texnik qaror qilganda yoki siz bilmagan narsa chiqqanda shu yerga yozadi.
> Bu fayl portfoliongizning eng qimmatli qismi: u nimani **o'rganganingizni** ko'rsatadi.
> `savol` buyrug'i bilan `needs review` mavzulari bo'yicha o'zingizni tekshiring.

## 2026-12-18 — MVP va scope (loyiha doirasi)
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** TZ §3 dagi 8 moduldan Telegram bot chiqarildi — MVP da 7 modul qoldi (bosh sahifa, katalog, interaktiv xarita, do'kon kartochkasi, aksiyalar, admin panel, analitika) va ijarachi veb-kabineti ham kiradi.
- **Nega:** 27-dekabrgacha 9 kun bor va birinchi navbatda xaridor tajribasi muhim. MVP (eng kichik ishlaydigan mahsulot) — birinchi navbatda qiymat beradigan funksiyalar to'plami; bot esa alohida Bot API, webhook va moderatsiya oqimini talab qiladi.
- **Muqobil:** Botni ham MVP ga qo'shish (vaqt yetmay, sayt sifati tushishi xavfi) yoki butunlay rad etish (buyurtmachi TZ §4 da so'ragan — shuning uchun 2-bosqichda qaytadi).
- **Tekshiruv savoli:** Nega Telegram bot MVP dan tashqarida va uning o'rniga nima kiritildi?
- **Holat:** needs review

## 2026-12-18 — Interaktiv qavat xaritasi: SVG, Leaflet, Mapbox, Konva
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** qavat xaritasi uchun usullar solishtirildi: inline SVG + svg-pan-zoom, react-svg-map, Leaflet CRS.Simple + ImageOverlay, Mapbox image source, Konva canvas.
- **Nega:** TZ "SVG polygonlar, har biri store_id bilan, rang bilan ajratish" ni talab qiladi — inline SVG bu talabga bevosita mos; svg-pan-zoom pan/zoom ni beradi (BSD-2-Clause, ~2k yulduz). Leaflet/Mapbox — tayyor xarita dvigateli, lekin ortiqcha og'irlik; canvas (Konva) — DOM/accessibility/SEO uchun noqulay.
- **Muqobil:** Leaflet + CRS.Simple + ImageOverlay — tayyor pan/zoom/marker kerak bo'lsa; Mapbox — token va hisob talab qiladi.
- **Tekshiruv savoli:** Nega biz SVG + svg-pan-zoom ni tanladik (Leaflet yoki Konva emas)?
- **Holat:** needs review

## 2026-12-18 — Bepul hosting va baza limitlari (Vercel, Supabase, Neon, Turso, Cloudflare)
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** bepul limitlar rasmiy sahifalardan olindi: Supabase Free — 500 MB DB, 1 GB fayl, 50k MAU, 2 loyiha, 1 hafta harakatsizlikdan keyin "paused"; Neon Free — 1 GB DB, 100 CU-h/oy, 100 loyiha; Turso Free — 5 GB, 500 mln o'qish/oy; Vercel Hobby — 100 GB transfer, 1 mln function invocation/oy, kuniga 100 deploy, bir vaqtda 1 deploy; Cloudflare Pages — 500 build/oy, Workers Free 100k so'rov/kun, 10 ms CPU.
- **Nega:** 30 do'kon demo uchun bu limitlar yetarli; Supabase bitta joyda DB+Auth+Storage beradi — vaqt tejaladi; muhim tuzoq: Supabase free loyiha 1 hafta ishlatilmasa uxlab qoladi — demo oldidan ochish kerak.
- **Muqobil:** Neon + o'z auth — ko'proq DB hajmi, lekin auth/storage ni qo'lda qurish kerak; Cloudflare Workers — 10 ms CPU SSR uchun tor.
- **Tekshiruv savoli:** Supabase Free loyihasi bilan nima bo'ladi, agar uni 1 hafta ishlatmasangiz?
- **Holat:** needs review

## 2026-12-18 — Ranglar: 60-30-10, bitta aksent va WCAG kontrast
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** dizayn ranglari bo'yicha qo'shimcha research: neytral + bitta aksent; 60-30-10; WCAG AA kontrast — oddiy matn 4.5:1, katta matn 3:1; nomzod ranglar: qizil #C1272D (5.44:1), ko'k #0B57D0 (5.95:1), oltin #B8860B (3.03:1 — faqat katta matn).
- **Nega:** NN/g 60-30-10 misoli (Apple News: 60% oq/kulrang, 30% ko'k, 10% pushti aksent faqat CTA) va "2–3 rangdan boshlang" maslahati; WCAG/WebAIM: 4.5:1 / 3:1; "soft off-white + charcoal text — eng xavfsiz asos" (Media.io); oltin va yorqin yashil kichik matnda kontrastdan o'tmaydi.
- **Muqobil:** ko'p rangli palet yoki faqat oq-qora — 60-30-10 soddaroq va izchil; rangni faqat CTA/aktiv holatlarga ishlatish.
- **Tekshiruv savoli:** WCAG AA bo'yicha oddiy matn kontrasti kamida necha bo'lishi kerak va 60-30-10 nima?
- **Holat:** needs review

## 2026-12-19 — Next.js 16: Cache Components o'chirildi, klassik dynamic rendering
- **Faza / stage:** 4 (Stage 1)
- **Qaror / vaziyat:** create-next-app 16.5.3 `cacheComponents: true` va `partialPrefetching: true` bilan keldi; ikkalasi `next.config.ts` dan olib tashlandi.
- **Nega:** Cache Components yoqilganda keshsiz har bir o'qish (cookies, searchParams, DB so'rov) `<Suspense>` ichida bo'lishi shart; bizning har bir sahifa `lang` cookie va tirik Supabase ma'lumotini har so'rovda o'qiydi — klassik dynamic rendering Stage 1 uchun sodda va tushunarli.
- **Muqobil:** 16.5 standartini saqlash — har sahifaga Suspense chegaralari qo'shish kerak bo'lardi; keyinchalik `/aksiyalar` yoki xaritani "use cache" bilan statik qilish mumkin.
- **Tekshiruv savoli:** Nega biz Cache Components ni o'chirdik va cookies o'qigan sahifa qanday render bo'ladi?
- **Javob (2026-12-19):** to'g'ri: Cache Components yoqilganda keshsiz har bir o'qish Suspense ichida bo'lishi kerak edi; bizda har sahifa har so'rovda `lang` cookie va Supabase ma'lumotini o'qiydi → klassik dynamic rendering, har so'rovda qayta o'qilib sahifa dinamik shakllanadi. (Qo'shimcha aniqlik: Suspense bilan birga "use cache" direktivasi ham bor.)
- **Holat:** understood

## 2026-12-19 — Node 20.16 va Vitest: paket versiyasini `engines` talabiga qarab tanlash
- **Faza / stage:** 4 (Stage 1)
- **Qaror / vaziyat:** `npm i -D vitest` oxirgi (5.x) versiyani tanladi va ERESOLVE berdi: u Vite 8 (Node ≥20.19) va `@types/node ^22` talab qiladi. Yechim: `vitest@3.2.7` + rootga `vite@^6.3.5` (ikkalasi Node 20.16 bilan mos); config `vitest.config.mts` (CJS ogohlantirishisiz).
- **Nega:** Har bir npm paketida `engines` (qaysi Node versiyalarida ishlaydi) va `peerDependencies` (mos hamkasb paketlar) bor; npm ularni tekshiradi. Eski Node'da yangi asbob o'rnatilmasligi yoki ishlamasligi mumkin — versiyani ongli tanlash yoki Node'ni yangilash kerak.
- **Muqobil:** Node 22 LTS ga o'tish — keyin vitest 5 / vite 8 ga ko'tarish mumkin; `--legacy-peer-deps` bilan majburlash — yashirin nomuvofiqlikni yashiradi, xavfli.
- **Tekshiruv savoli:** Nega biz vitest 5 emas, 3.2.7 ni o'rnatdik va bu qanday cheklovdan kelib chiqdi?
- **Javob (2026-12-19):** to'g'ri: 3.2.7 bizdagi Node 20.16 bilan mos (`engines ^18 || ^20 || >=22`); Node'ni yangilasak vitest 5 ham bo'ladi. Aniqlik: vitest 5 ERESOLVE berdi, chunki Vite 8 Node ≥20.19 talab qiladi va peer `@types/node ^22` (bizda `^20`).
- **Holat:** understood

## 2026-12-19 — Nega `events` ga brauzerdan emas, server Route Handler orqali yozamiz (RLS + service key)
- **Faza / stage:** 4 (Stage 2)
- **Qaror / vaziyat:** `/api/events` Route Handler zod bilan tekshiradi va `events` ga service-role admin client bilan yozadi; anon rolga INSERT siyosati berilmagan.
- **Nega:** service key — maxfiy kalit, u RLS ni chetlab o'tadi; brauzerga tushsa har kim cheksiz soxta voqea yozadi. Server tomonda validatsiya (zod) + keyin rate limiting (Stage 5) — himoya to'g'ri qatlamda; anon yozishi RLS bilan yopiq.
- **Muqobil:** anon uchun INSERT siyosati — sodda, lekin ochiq endpointga to'g'ridan-to'g'ri yozish va spam; SECURITY DEFINER RPC — ishlaydi, lekin serverda bitta joyda validatsiya qulayroq.
- **Tekshiruv savoli:** Nega analytics voqealarini brauzerdan emas, server Route Handler orqali service kaliti bilan yozamiz?
- **Javob (2026-12-19):** to'g'ri: service key brauzerga chiqsa, u orqali ruxsatsiz buyruqlar/xavfli amallar bajarilishi mumkin — kalit RLS ni chetlab o'tadi, shuning uchun faqat server Route Handler + zod. To'ldirish: spamga qarshi rate limiting Stage 5 da.
- **Holat:** understood

## 2026-12-19 — UI/UX benchmark qanday o'tkaziladi: savdo markazi saytlarida nimalarga qarash
- **Faza / stage:** 4 (Stage 2 / dizayn sayqali)
- **Qaror / vaziyat:** 5 ta savdo markazi sayti (Mall of America, Dubai Mall, Westfield London, Meadowhall, Mappedin platformasi) ko'rildi; topilmalar `docs/RESEARCH.md` §6 da, havolalar ro'yxati bilan.
- **Nega:** Savdo markazi saytida xaridor 3 savolga tez javob izlaydi: «qaysi do'kon bor?», «qayerda?», «nima foydali/aksiya?». Kuchli saytlar buni bir xil naqshda beradi: kartochkada kategoriya + qavat/joylashuv + holat; ro'yxat ↔ xarita o'zaro bog'langan; aksiyada muddat yorlig'i; hero'da bitta sarlavha + CTA.
- **Muqobil:** Faqat o'z didimizga tayanish — sekin va "oddiy MVP" ko'rinishiga olib keldi (aynan shu yuz berdi).
- **Tekshiruv savoli:** Savdo markazi saytining do'kon kartochkasida qaysi 3 ta kontekst foydalanuvchiga eng ko'p yordam beradi va nega?
- **Holat:** needs review

## 2026-12-21 — Premium ko'rinish rangdan emas: kontrast ritmi, tipografiya, harakat, aksent intizomi
- **Faza / stage:** 4 (Stage 2 / dizayn sayqali)
- **Qaror / vaziyat:** Dasturchi referanslari + SQB AI CSS tahlili asosida «monoxrom editorial» yo'nalishi tanlandi: oq/qora bandlar, Inter Tight + Inter + Geist Mono, `.reveal` scroll-animatsiya, accent faqat primary CTA/tanlovda.
- **Nega:** SQB AI deyarli monoxrom (#0a0a0a/#262626 + och neytral) va juda kam semantik aksent ishlatadi; harakat esa `revealRise` (opacity 0→1, translateY 36px→0, 1s) bilan beriladi. Palitra o'zgarmagan holda «qimmat» hissini ritm, ierarxiya va harakat beradi.
- **Muqobil:** Palitrani almashtirish yoki ko'p rangli bezaklar — TZ («minimalistik, ko'zni chalg'itmaydigan») ga zid; animatsiya kutubxonasi (framer-motion) — kichik loyihaga ortiqcha, CSS + IntersectionObserver yetarli.
- **Tekshiruv savoli:** Bir xil palitra bilan sayt «premium» bo'lishi uchun qanday 4 narsa kerak (rangdan tashqari)?
- **Javob (2026-12-21):** to'g'ri: kontrast ritmi yo'qligi, tipografik ierarxiya sayozligi, harakat yo'qligi, vizual material va detallar yo'qligi; qo'shimcha — aksent intizomi (ko'k juda ko'p ishlatilgan).
- **Holat:** understood

## 2026-12-22 — Auth: sessiya httpOnly cookie'da, `getUser()` serverda, rol tekshiruvi sahifada (proxy faqat yangilaydi)
- **Faza / stage:** 4 (Stage 3 / Auth poydevori)
- **Qaror / vaziyat:** Kirish Supabase Auth `signInWithPassword` orqali Server Action'da (zod bilan tekshiriladi); sessiya httpOnly cookie'da (`@supabase/ssr`). Next 16 da eski `middleware` endi `proxy.ts` deb ataladi — u faqat sessiya cookie'sini yangilaydi (`auth.getUser()`); rol tekshiruvi sahifa/Server Action ichida + RLS ikkinchi qatlam.
- **Nega:** Serverda haqiqiy foydalanuvchini faqat `auth.getUser()` qaytaradi (JWT ni Supabase Auth bilan tekshiradi) — `getSession()` esa cookie'dagi ma'lumotga ishonadi, uni soxtalashtirish mumkin. Next.js hujjati ham proxy'da faqat "optimistic" cookie tekshiruvini tavsiya qiladi, DB so'rovlarini emas. Parol bizning kodimizga umuman tegmaydi — Supabase xeshlaydi; xato xabari qaysi maydon noto'g'riligini aytmaydi (akkauntni aniqlashning oldini oladi).
- **Muqobil:** Rolni faqat proxy'da tekshirish — tez, lekin DB so'rovi har so'rovda ishlaydi (hujjat maslahat bermaydi); faqat RLS ga tayanish — sahifa ochilib, keyin xato ko'rsatadi. Yechim: sahifa/action tekshiruvi + RLS birga.
- **Tekshiruv savoli:** Nega serverda `getSession()` emas, `auth.getUser()` ishlatamiz va Next 16 da `proxy.ts` qanday vazifani bajaradi?
- **Holat:** needs review

## 2026-12-22 — Admin CRUD: `<form action={serverAction}>` + `?xato=`; yozuv admin sessiyasi bilan (RLS), audit — service key bilan
- **Faza / stage:** 4 (Stage 3.3 / Admin CRUD)
- **Qaror / vaziyat:** Barcha admin formalari oddiy server-rendered `<form action={serverAction}>` — JS talab qilmaydi; zod tekshiruvi serverda; xatolar `?xato=<kod>` bilan qaytadi. Yozishlar adminning o'z sessiyasi bilan ketadi (RLS `*_admin_all` → `is_admin()` ikkinchi qatlam); `audit_log` ga yozuv esa service-role client bilan (chunki unga INSERT siyosati yo'q, faqat admin o'qiy oladi). `stores.search_text` har saqlashda `buildSearchText(...)` bilan qayta hisoblanadi.
- **Nega:** Kam kod, progressive enhancement (forma JS o'chsa ham ishlaydi), validatsiya faqat bitta joyda (server), huquq ikki qatlamda (action `requireAdmin()` + RLS). Audit yozuvi muvaffaqiyatli amaldan keyin ketadi.
- **Muqobil:** Har entity uchun client `useActionState` formalari — ko'proq kod, bir xil natija; to'g'ridan-to'g'ri service key bilan yozish — RLS ni chetlab o'tadi, xavfsizlik qatlami yo'qoladi.
- **Tekshiruv savoli:** Nega CRUD yozuvlarini service key bilan emas, adminning o'z sessiyasi bilan qilamiz va `audit_log` nega boshqacha?
- **Holat:** needs review

## 2026-12-22 — Ijarachi bazaga to'g'ridan-to'g'ri yozmaydi: faqat `change_requests` (pending) + zod allowlist
- **Faza / stage:** 4 (Stage 4.1 / ijarachi kabineti)
- **Qaror / vaziyat:** `/kabinet/dokonlar/[id]` dagi 4 ta forma (do'kon maydonlari, mahsulot qo'shish/tahrirlash, aksiya taklifi) bazaga emas, `change_requests` ga `pending` yozadi. Zod sxemasi — payload uchun **allowlist**: `slug`, `category_id`, `floor_id`, `zone_id`, `is_active` kabi admin maydonlari formaga qo'shilsa ham kesib tashlanadi. Egalik `store_tenants` orqali tekshiriladi (begona do'kon → 404). RLS `change_requests_insert_own` yana: o'z do'koni + `submitted_by = auth.uid()` + `status = 'pending'`.
- **Nega:** TZ §5 — ijarachi kontenti admin tasdig'idan keyin ommaga chiqadi; ijarachi asosiy jadvallarga yozolmasligi kerak. Ikki qatlam: Server Action tekshiruvi + RLS. Payload keyinchalik moderator tomonidan qayta tekshiriladi (u foydalanuvchi yuborgan JSON).
- **Muqobil:** Ijarachiga `stores`/`products` ga to'g'ridan-to'g'ri UPDATE (RLS bilan) — moderatsiya yo'qoladi, noto'g'ri kontent darhol ommaga chiqadi.
- **Tekshiruv savoli:** Nega ijarachi taklifi `payload` ida `floor_id` yoki `slug` bo'lishi mumkin emas va buni nechta qatlam ta'minlaydi?
- **Holat:** needs review

## 2026-12-22 — Taklifnoma oqimi: `inviteUserByEmail` (service role) + `/parol` sahifasi (Stage 4.5)
- **Faza / stage:** 4 (Stage 4.5 / hisob taklifi)
- **Qaror / vaziyat:** Superadmin `/admin/foydalanuvchilar` da email + ism + rol kiritadi → Server Action `inviteUserAction` (`requireSuperadmin` + zod) service-role client bilan `auth.admin.inviteUserByEmail(email, { data: { full_name }, redirectTo: <origin>/parol })` chaqiradi → Supabase taklif xati yuboradi → havola `/auth/v1/verify` → 303 → `/parol#access_token=…` (hash-token, implicit oqim) → brauzer klienti (`detectSessionInUrl`) sessiyani cookie'ga oladi → `updateUser({ password })` → rol bo'yicha `/kabinet` yoki `/admin`. `handle_new_user` trigger profili `tenant` + `full_name` bilan yaratadi; boshqa rol tanlansa action profilni ko'taradi; audit `user.invite`; kutilayotgan takliflarga «Taklif yuborilgan» belgisi. Supabase ichki email cheklovi: MX tekshiradi (soxta domenlar `email_address_invalid`), faqat loyiha jamoasi a'zolariga yuboradi va tez `over_email_send_rate_limit` beradi — prod uchun custom SMTP.
- **Nega:** Admin parol o'ylab topmaydi — foydalanuvchi o'zi xohlagan parolni o'rnatadi (xavfsizroq va real loyihalardagi standart oqim); parol hech qachon chat/email orqali uzatilmaydi. Auth Admin API service kalit talab qiladi — shuning uchun faqat serverda, rol tekshiruvidan keyin; xato kodlari (`exists`, `bad_email`, `rate_limit`, `invite`) foydalanuvchiga aniq xabar beradi.
- **Muqobil:** `admin.createUser` bilan vaqtinchalik parol (SMTP shart emas, lekin parolni yetkazish muammosi va parol almashtirish sahifasi yo'q); `scripts/seed_users.mjs` (faqat demo).
- **Tekshiruv savoli:** Nega parolni admin emas, taklif qilingan foydalanuvchining o'zi `/parol` sahifasida o'rnatadi va nega `inviteUserByEmail` faqat serverdagi Server Action ichida chaqiriladi?
- **Holat:** understood — 2026-12-23 da ikkala savolga ham to'g'ri javob berildi: parolni ochiq messenjerda yuborish xavfsizlikka zid (foydalanuvchi o'zi o'rnatadi); service-role kalit RLS ni chetlab o'tadi, brauzerga chiqsa har kim hamma ma'lumotni o'qib/o'zgartira oladi — shuning uchun faqat serverda, rol tekshiruvidan keyin.

## 2026-12-23 — PKCE va email havolasi: /parol tokenlarni o'zi qabul qiladi; bitta do'kon — bitta ijarachi
- **Faza / stage:** 4 (Stage 4 review fix)
- **Qaror / vaziyat:** Supabase `/auth/v1/verify` taklif havolasini `/parol#access_token=…&refresh_token=…` (implicit oqim) bilan qaytaradi, lekin `@supabase/ssr` brauzer klienti doim `flowType: "pkce"` — `detectSessionInUrl` hash-tokenlarni «Not a valid PKCE flow url» deb rad etadi va cookie'dagi eski sessiya (superadmin) qolib ketadi; natijada `updateUser({ password })` taklif qilingan akkaunt o'rniga **kirgan admin**ning parolini o'zgartirdi. Tuzatish: `/parol` fragmentni o'zi o'qiydi (`parseInviteFragment`) va `setSession` bilan sessiyani almashtiradi; tokenlar bo'lmasa forma ochilmaydi (faqat sahifa yangilanganda `sessionStorage` flagi bilan davom etadi); qaysi email uchun parol o'rnatilayotgani ko'rsatiladi. Do'kon bandligi: `store_tenants` da `unique(store_id)` yo'q edi — server action eski bog'lanishlarni o'chirishdan OLDIN `conflictingStoreIds` bilan tekshiradi, UI band do'konni o'chiq qiladi, migratsiya bazada ham qulflaydi. Forma validatsiyasi: `noValidate` — xato xabari sayt dizaynida chiqadi, brauzer pufagi emas.
- **Nega:** Email havolasidagi token — bir martalik dalil; uni ishlatmasdan formani ochish «kimning parolini o'zgartiryapman?» degan savolni javobsiz qoldiradi. Do'kon egaligi esa ko'p qatorli (cross-row) qoida — RLS qator darajasida bunday tekshiruvni bilmaydi; shuning uchun UI + Server Action + DB constraint uch qatlam.
- **Muqobil:** `detectSessionInUrl` ga ishonish (PKCE da ishlamaydi — aynan shu xato); alohida implicit klient yaratish (ikki klient bitta cookie uchun kurashadi); do'konni bir nechta ijarachiga ruxsat berish (reja «1 ijarachi → 1–3 do'kon» deydi).
- **Tekshiruv savoli:** Nega `inviteUserByEmail` va `listUsers` service-role kalitini talab qiladi va nega bu chaqiruvlar faqat Server Action ichida (brauzerda emas) bajariladi? Yana: nega email havolasi sahifasi eski cookie sessiyasiga ishonmasligi kerak?
- **Holat:** understood — 2026-12-23: eski cookie'dagi superadmin sessiyasi qoladi, supabase/ssr PKCE klienti hash-tokenlarni rad etadi → `updateUser` boshqa (admin) akkaunt parolini o'zgartiradi; service-role kalit RLS ni chetlab o'tadi, brauzerga chiqsa hamma ma'lumot o'qiladi/o'zgartiriladi. Qo'shimcha savol (unique `store_id`): ilova tekshiruvi ikki admin bir vaqtda yozganda yoki SQL skriptda dublikatni to'sa olmaydi — bazadagi `unique` kafolatlaydi → to'g'ri javob.

## 2026-12-23 — Admin 2FA: TOTP orqali aal2 (Supabase MFA) va server guardlari (Stage 5.1)
- **Faza / stage:** 5.1 (xavfsizlik: admin 2FA)
- **Qaror / vaziyat:** Superadmin va kontent-menejer uchun TOTP 2FA majburiy (Supabase MFA). Supabase access-token JWT ichida `aal` claim bor: `aal1` = faqat parol, `aal2` = parol + TOTP. `getAuthUser()` endi `mfa.getAuthenticatorAssuranceLevel()` dan `aal` ni ham qaytaradi; admin layout va `requireAdmin`/`requireSuperadmin` (barcha admin Server Action'lar) aal1 sessiyani `/2fa` ga yuboradi. `/2fa` (root layoutda, `/admin` tashqarisida): birinchi kirishda `mfa.enroll({factorType:"totp"})` → QR (SDK SVG data URI qiladi) + maxfiy kalit → `challengeAndVerify` → cookie'dagi JWT aal2 bo'ladi → `/admin`; keyingi kirishlarda faqat kod so'raladi. Authenticator yo'qolsa: `node scripts/reset_mfa.mjs <email>` (Admin REST bilan faktorlarni o'chiradi; keyingi login qaytadan ulaydi).
- **Nega:** Parol o'g'irlansa ham admin panelga kirib bo'lmaydi — TOTP kodini faqat telefon egasi biladi. Muhimi: `getUser()` kimligini tekshiradi, `aal` esa sessiya qanchalik kuchli ekanini; shuning uchun aal2 talabi UI da emas, umumiy guardda va layoutda (aal1 sessiya Server Action'ni baribir chaqira olmasin). Kodni Supabase MFA tekshiradi — o'zimiz TOTP hisoblamaymiz.
- **Muqobil:** TOTP ni qo'lda yozish (secret/QR/verifikatsiya — Supabase MFA allaqachon beradi); faqat sahifani yopish (aal1 sessiya action'ni chaqira olardi); faqat `proxy.ts` da tekshirish (rol/AAL tekshiruvlari hozircha sahifa va action yonida).
- **Tekshiruv savoli:** Nega 2FA tekshiruvi `getUser()` dan keyin `aal` claim bo'yicha qilinadi va nega u `requireAdmin`/`requireSuperadmin` ichida ham takrorlanadi?
- **Holat:** understood — 2026-12-23: `scripts/totp.mjs` kabi yordamchi fayl 2-bosqich kodini kalitdan hisoblab bera oladi, shuning uchun 2FA maxfiy kaliti faqat xavfsiz authenticator ilovasida (telefonda, Ente/Aegis va h.k.) saqlanishi kerak; skript — faqat demo/sinov vositasi, real loyihada kalit hech qachon `.env`/repo/yonida turmaydi.

## 2026-12-23 — Rate limiting: Postgres fixed window + atomik RPC, xotiradagi zaxira (Stage 5.2)
- **Faza / stage:** 5.2 (xavfsizlik: rate limiting)
- **Qaror / vaziyat:** `/api/events` — 30/daqiqa/IP; login — 10/10 daqiqa (IP+email); `/api/suggest` — 60/daqiqa/IP. Qoidalar `lib/rate-limit.ts` da (testlangan), hisoblagich `rate_limits` jadvalida; atomiklik `hit_rate_limit(key, limit, window)` SQL funksiyasi bilan (muddati o'tgan oynani reset qiladi, `allowed/remaining/retry_after` qaytaradi). Faqat service-role klient chaqiradi: jadvalda RLS yoqilgan, policy yo'q, anon/authenticated huquqlari olib tashlangan (`check_rls` tekshiradi). Baza javob bermasa — 60 soniyaga in-memory oynaga o'tadi, keyin yana bazani sinaydi. 429 javoblarda `Retry-After`; login formasida yangi `rate_limited` holati va xabar; IP — `x-forwarded-for` birinchi hopi (Vercel qo'yadi), bo'lmasa `x-real-ip`.
- **Nega:** Har bir Vercel lambda o'z xotirasiga ega — in-memory limit amalda ishlamaydi; Postgres allaqachon bor, atomik RPC poyga (race) da hisobni yo'qotmaydi va `check_rls` uni tekshiradi. Limiter yiqilishi endpointni yiqitmasligi kerak — shuning uchun fail-soft zaxira.
- **Muqobil:** faqat in-memory (serverless da ishonchsiz); Upstash/Redis (yangi xizmat va kalitlar); RPC siz read-modify-write (poygada hisob yo'qoladi); limitni faqat `proxy.ts` da (yashirin bitta nuqta).
- **Tekshiruv savoli:** Nega hisoblagichni ilova xotirasida emas, Postgres jadvalida saqlaymiz va nega `hit_rate_limit()` RPC kerak (oddiy select + update yetarlimi)?
- **Holat:** needs review

## 2026-12-23 — CSV import: o'z RFC 4180 parseri, hammasini tekshirib keyin yozish, tabiiy kalitlar bo'yicha upsert (Stage 5.3)
- **Faza / stage:** 5.3 (kontent: CSV import)
- **Qaror / vaziyat:** `/admin/import` — do'konlar va mahsulotlar uchun 2 ta karta (admin layout + `requireAdmin`: rol va aal2). `lib/csv.ts` — kutubxonasiz RFC 4180 parser (qo'shtirnoq, `""`, ichidagi vergul/yangi qator, CRLF, BOM); `lib/admin/import.ts` — sarlavhani tekshirish (barcha ustunlar majburiy, ortiqchasi e'tiborsiz), har qatorni zod bilan tekshirish, slug/raqam bo'yicha lookup, fayl ichidagi dublikatlar; bitta xato bo'lsa **hech narsa yozilmaydi** (qator raqami bilan xabarlar). Yozish: do'konlar — `slug` bo'yicha upsert (yangilashda `zone_id` tegmaydi, `search_text` qayta quriladi), mahsulotlar — do'kon slug'i + nom bo'yicha upsert. Natija `useActionState` orqali («1 ta qo'shildi, 1 ta yangilandi»), limit 256 KB / 200 qator, audit `store.import`/`product.import`.
- **Nega:** PRD F10 — «do'konlar va kontentni jadval faylidan yuklash». Avval hammasini tekshirish — yarim importni qaytarish qiyin; tabiiy kalitlar (slug; do'kon+nom) — takroriy yuklashda dublikat yaratmaydi; `zone_id` ni CSV dan yozmaslik — xarita zonasi jismoniy fakt, u faqat admin qo'lida.
- **Muqobil:** papaparse kabi kutubxona (60 qatorlik parser yetadi va testlangan); xlsx (Excel CSV UTF-8 qilib saqlaydi); bitta RPC bilan atomik bulk (bir admin uchun ortiqcha; xatoda qancha yozilgani halol qaytariladi).
- **Tekshiruv savoli:** Nega CSV importda avval hamma qator tekshiriladi, keyin yoziladi va nega do'konlarni `slug` bo'yicha upsert qilamiz (oddiy insert emas)?
- **Holat:** needs review

## 2026-12-23 — Lighthouse mobile ≥80 va accessibility asoslari: eager reveal, kontrast, label-in-name (Stage 5.4)
- **Faza / stage:** 5.4 (performance + accessibility)
- **Qaror / vaziyat:** Lighthouse 12.6.1 (mobile, `next start`, simulyatsiya qilingan throttling) bilan 5 sahifa o'lchandi: boshlang'ich ballar perf 68–91, a11y 93–96. LCP kechikishining sababi: hero bloklari `Reveal` ichida edi — `.reveal:not(.is-in) { opacity: 0 }` hydration + IntersectionObserver'gacha, keyin 0.8s rise → `Reveal` ga `eager` rejimi qo'shildi (SSR'dan `is-in`, animatsiya yuklanishda boshlanadi; scroll-reveal pastdagi bloklarda qoladi) va 5 sahifaning hero'siga qo'llandi. A11y tuzatishlari: footer `text-white/40 → /60` (kontrast), `FilterSelect` tugmalari `aria-labelledby="label value"` (WCAG 2.5.3 label-in-name), `/aksiyalar` ga sr-only `<h2>` (heading order), root layoutga skip-link + `<main id="main" tabIndex={-1}>`.
- **Nega:** PRD NFR — Lighthouse mobile Performance ≥80, klaviatura va ekran o'qigich asoslari. Birinchi ekran JS'ga bog'liq bo'lmasligi kerak: `opacity: 0` hydration'gacha LCP'ni ~3.5s ga cho'zadi; `eager` bilan birinchi paint darhol ko'rinadi. Label-in-name — ko'rinadigan matn ovozli nomda bo'lishi shart (WCAG 2.5.3).
- **Muqobil:** reveal animatsiyasini butunlay olib tashlash (dizayn qarori uni saqlash edi); CSS-only opacity animatsiyasi (baribir LCP'ni kechiktiradi); CI'da Lighthouse (hozircha pipeline yo'q, qo'lda o'lchanadi).
- **Tekshiruv savoli:** Nega birinchi ekran kontentini `IntersectionObserver`/hydration ortiga yashirish LCP'ni yomonlashtiradi va `Reveal eager` buni qanday hal qiladi?
- **Holat:** needs review

## 2026-12-24 — Independent xavfsizlik review: bola jadval RLS siyosati ota jadval holatini takrorlashi shart; `@supabase/ssr` cookie'si httpOnly emas (Stage 5.5)
- **Faza / stage:** 5.5 (xavfsizlik review)
- **Qaror / vaziyat:** `products` va `promos` ning public-read siyosatlari `stores.is_active` ni tekshirmasdi — nofaol do'konga tegishli mahsulot va faol aksiya to'g'ridan-to'g'ri Data API'dan anon o'qilardi (`check_rls`: 30 PASS, 2 FAIL bilan qayta chiqarildi). `20261224000001_active_store_content_rls.sql` ikkala siyosatga `exists (select 1 from stores s where s.id = ...store_id and s.is_active)` qo'shdi; `check_rls` ga vaqtincha nofaol qilish probe'i (3 yangi tekshiruv → 32). `next.config.ts`: baseline headerlar (`nosniff`, `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `X-Powered-By` o'chirildi). `/api/events`: 2 KB body chegarasi (413). Ikkinchi topilma: `@supabase/ssr@0.12.7` sessiya cookie'sini `httpOnly: false` bilan yozadi (brauzer klienti `/2fa` MFA va `/parol` invite oqimlarida sessiyani o'qiydi) — docs/izohlar tuzatildi, risk qabul qilindi.
- **Nega:** RLS har bir jadvalda alohida ishlaydi: ota jadval (`stores_public_read`) nofaol do'konni yashirsa ham, `using (true)` bo'lgan bola jadval o'z qatorlarini baribir beradi — shuning uchun «ko'rinadigan qator = ota yozuvi ham faol» qoidasini bola siyosatida takrorlash kerak. Headerlar va body limiti — arzon mudofaa qatlamlari (clickjacking, MIME sniffing, kichik DoS). httpOnly'ni majburlash MFA/invite oqimlarini server action'ga ko'chirishni talab qiladi — o'shanga qadar XSS sink yo'qligi + headerlar bilan yopamiz.
- **Muqobil:** faqat UI'da yashirish (yetarli emas — Data API to'g'ridan-to'g'ri ochiq); cookie'ni darhol httpOnly qilish (2FA/invite refactor — keyinga); to'liq nonce-based CSP (keyinga).
- **Tekshiruv savoli:** Nega nofaol do'konni yashirish uchun `stores` siyosatini tuzatish yetmaydi va nega `@supabase/ssr` cookie'si `httpOnly: false`?
- **Javob (2026-12-24):** to'g'ri: RLS har jadvalda alohida ishlaydi — `stores` yashirilgani bilan `products`/`promos` ochiq qolaveradi, shuning uchun bola siyosatda ota holatini takrorlash kerak; `@supabase/ssr` esa 2FA va parol kabi client-side oqimlarda brauzer JS sessiyani o'qishi kerakligi uchun cookie'ni `httpOnly: false` qiladi.
- **Holat:** understood

## 2026-12-26 — Filtr holatini URL da saqlash va yo'lni eng yaqin nuqtadan boshlash (6.6)
- **Faza / stage:** 4 (Stage 6.6)
- **Qaror / vaziyat:** kirish nuqtasi filtri (Kirish/Lift/Eskalator/Zinapoya) havola-chiplar bilan `?access=` parametriga yoziladi; sahifa uni `resolveAccessKind` bilan tekshiradi (tur shu qavatda bo'lmasa standart: 1-qavat «Kirish», 2–4 «Lift»); yo'l `nearestFeature` orqali eng yaqin feature markazidan boshlanadi; `buildRoute` uchinchi argument `entryKind` oldi — faqat `entrance` qavat 1 yo'lagi (x=395) dan yuradi.
- **Nega:** URL — yagona holat manbai: havola share qilinadi, Back ishlaydi, client effekt kerak emas (6.5 dagi `navKey` naqshi davom etadi). `nearestFeature` zinapoya 2 ta bo'lgan qavatda to'g'ri tomonni tanlaydi. `buildRoute` eski sharti `entry.y > 290` ni «pastki kirish» deb bilardi — yangi turlar (pastki o'ng zinapoya y=379) xato yo'lakdan yurardi; shuning uchun branch turga bog'landi.
- **Muqobil:** filtrni `useState` bilan saqlash (URL o'zgarmaydi, share qilinmaydi); har bir tur uchun alohida marshrut funksiyasi (keraksiz takror).
- **Tekshiruv savoli:** Nega filtr holatini client state emas, URL parametrida saqlaymiz va `buildRoute` endi `entryKind` so'raydi?
- **Holat:** needs review

## 2026-12-26 — Xarita qidiruvi: token + mahsulot + kalit so'z→kategoriya (Stage 6.7)
- **Faza / stage:** 4 (Stage 6.7)
- **Qaror / vaziyat:** `lib/map-search.ts` — sof funksiya `matchMapStores`: tokenlar `normalizeSearch` bilan normallashtiriladi (lotin/kirill bir xil); avval do'kon nomi (`name_uz+name_ru`), keyin do'kon mahsulotlari nomlari, oxirida `KEYWORD_CATEGORIES` lug'ati (`tufli → poyabzal`...) bo'yicha kategoriya; `searchMapStores` 30 do'kon va ~120 mahsulotni olib JS da saralaydi; xarita sahifasida GET forma (`?q=&category=`), yon panelda natijalar ro'yxati.
- **Nega:** kichik datasetda JS matching testlanadigan va tez; qidiruv butun katalog bo'yicha (foydalanuvchi qavatni bilmasligi mumkin), natija havolasi `/xarita?floor&store` orqali mavjud tanlov/yo'l oqimini qayta ishlatadi — yangi holat kodi kerak emas.
- **Muqobil:** har token uchun SQL ILIKE (mahsulot bo'yicha fan-out so'rovlar), alohida natija kartasi (sahifa balandligi ortadi).
- **Tekshiruv savoli:** Nega qidiruvni SQL da emas, `matchMapStores` sof funksiyasida qilamiz va natija nega `/xarita?floor&store` havolasi bilan ochiladi?
- **Holat:** needs review

## 2026-12-26 — Jonli qidiruv: indeks bir marta serverdan, saralash brauzerda (Stage 6.7 review; avvalgi yozuvni to'ldiradi)
- **Faza / stage:** 4 (Stage 6.7 review)
- **Qaror / vaziyat:** `searchMapStores` o'rniga `getMapSearchIndex(lang)` — sahifa 30 do'kon + ~120 mahsulot nomini bir marta oladi; `MapExplorer` har o'zgarishda `matchMapStores` ni brauzerda `useMemo` bilan hisoblaydi. Forma GET bo'lib qoladi (JS'siz + ulashiladigan URL; yashirin `floor/store/access/qr`), natija havolalari `&q=&category=` ni saqlaydi, jonli holat URL props'iga kalitlangan (`initialQuery|initialCategory`), «Tozalash» — tugma. Kategoriya filtri endi `FilterSelect` (native `<select>` yo'q).
- **Nega:** har harf uchun server/API so'rovi kerak emas — ma'lumot kichik (RSC payload ~10 KB); sof funksiya ikki tomonda bir xil, testlar bitta; katalog sahifasidagi naqsh (yozganda jonli, Enter URL ni yangilaydi) bilan bir xil.
- **Muqobil:** debounce'langan server qidiruvi + `/api/map-search`; `window.history.replaceState` har harfda (URL va props uzilib qolardi).
- **Tekshiruv savoli:** Nega `MapExplorer` natijalarni serverdan so'ramaydi va nega natija havolasiga `&q=` qo'shiladi?
- **Holat:** needs review

## 2026-12-26 — Next 16 rasm: `getImageProps` bilan art-direction (Stage 6.8)
- **Faza / stage:** 4 (Stage 6.8)
- **Qaror / vaziyat:** hero rasm `<picture>` bilan: `≥640px` da `hero.jpg` (2000×1125), undan kichikda `hero-mobile.jpg` (900×1125); ikkalasi ham `getImageProps` orqali `/_next/image` URL'lariga aylanadi, `<img>` da `loading="eager"` + `fetchPriority="high"`. `quality` berilmadi (Next 16 `images.qualities` standart `[75]`).
- **Nega:** Next 16 `priority` deprecate; `getImageProps` — rasmni `<picture>` ichida ishlatishning rasmiy yo'li (art direction: mobil kesim alohida fayl). `loading="eager"` — LCP rasm darhol yuklanadi; `fetchPriority="high"` — brauzer ustuvorligi.
- **Muqobil:** bitta `<Image fill>` (mobil fayl ishlatilmaydi), yoki ikkita `<Image>` (ikkalasi ham yuklanadi — ortiqcha trafik).
- **Tekshiruv savoli:** Nega hero rasm `<Image>` emas `<picture>` + `getImageProps` bilan qilindi va nega `quality` ko'rsatilmadi?
- **Holat:** needs review

## 2026-12-26 — Health endpoint va `outputFileTracingIncludes` (Faza 5 — Ship)
- **Faza / stage:** 5 (Ship)
- **Qaror / vaziyat:** `GET /health` qo'shildi — 200 `{ status: "ok", version }`; versiya ildizdagi `VERSION` faylidan o'qiladi va `next.config.ts` da `outputFileTracingIncludes: { "/health": ["./VERSION"] }` bilan route bundle'iga qo'shiladi (Node runtime, `Cache-Control: no-store`).
- **Nega:** deploydan keyingi tekshiruv va uptime monitor uchun sirsiz, bazaga tegmaydigan nuqta kerak (AGENTS Phase 5: 200 + versiya). Vercel serverless funksiyaga faqat trace qilingan fayllarni jo'natadi — `fs.readFileSync("VERSION")` ni yolg'iz qoldirsak, jonli muhitda fayl topilmasdi.
- **Muqobil:** versiyani build vaqtida `env` ga yozish yoki `package.json` dan import qilish — ishlaydi, lekin versiya ikki manbaga bo'linadi; tracing include bilan manba bitta (`VERSION`) qoladi.
- **Tekshiruv savoli:** Nega `VERSION` faylini oddiy `fs.readFileSync` bilan o'qish Vercel'da yetarli emas va `outputFileTracingIncludes` nima qiladi?
- **Holat:** needs review

## 2026-12-26 — Cline sessiya zanjiri va COSTS hisobi (nega kunlik qatorlar eskiradi)
- **Faza / stage:** 5 (Ship)
- **Qaror / vaziyat:** Cline har yangi sessiya fayliga oldingi suhbat tarixini ko'chirib yozadi, shuning uchun `metadata.totalCost` zanjir bo'ylab yig'iladi (eng oxirgi sessiyaniki = loyiha jami: $5.36). `scripts/log_cost.py` esa `ts` bo'yicha takrorlarni olib tashlab, har bir so'rovni mahalliy kunga ajratadi; avtomatik qator — o'sha kundagi holatning surati.
- **Nega:** 12-24 qatori kunning o'rtasida yozilgan ($0.1392), aslida $0.4183; 12-25 va 12-26 umuman yozilmagan → COSTS.md jami $3.4307, real $5.36. Skriptni oxirida qayta ishga tushirish avtomatik qatorlarni to'liq qayta yozadi (qo'lda qatorlarga tegmaydi).
- **Muqobil:** hech narsa qilmaslik (jami noto'g'ri qoladi) yoki qo'lda tahrirlash (skript keyingi ishga tushirishda baribir qayta yozadi).
- **Tekshiruv savoli:** Nega `python scripts/log_cost.py` ni sessiyaning eng oxirida ishga tushirish kerak va u qaysi qatorlarni qayta yozadi, qaysilariga tegmaydi?
- **Holat:** needs review


## 2026-12-26 — Vercel: statik preset xatosi va `vercel.json` bilan framework qadash (Faza 5)
- **Faza / stage:** 5 (Ship)
- **Qaror / vaziyat:** Vercel loyihasi «Other» (statik) preset bilan qurilgani uchun `[STATIC_BUILD_NO_OUT_DIR] No Output Directory named "dist"` xatosi chiqdi; dashboard'da Framework Preset = Next.js qilingach ham Redeploy va yangi push bir xil xato berdi. Yechim: repo ildiziga `vercel.json` `{"framework": "nextjs"}` qo'shildi (qiymat openapi.vercel.sh schema enum'ida tasdiqlandi) — keyingi push (`73de3fb`) muvaffaqiyatli deploy bo'ldi.
- **Nega:** dashboard sozlamasi buildga qo'llanilmayotgan edi; repo konfiguratsiyasi commit bilan birga yuradi, ko'rinadi (review) va qaysi preset ishlatilishini aniq belgilaydi.
- **Muqobil:** dashboard sozlamasini qayta saqlash/Redeploy bosish (ishlamadi); `outputDirectory: ".next"` override (statik builder Next SSR ni ishga tushira olmaydi — noto'g'ri); yangi loyiha ochish (keraksiz).
- **Tekshiruv savoli:** Nega `vercel.json` dagi `framework` dashboard sozlamasidan ishonchliroq va `[STATIC_BUILD_NO_OUT_DIR]` xatosi nimani anglatadi?
- **Holat:** needs review


## 2026-12-27 — TOTP: maxfiy kalit faqat bir marta ko'rsatiladi — verified faktor = challenge rejimi

- **Faza / stage:** 5.1 (2FA) / 6 (xulosa tekshiruvi)
- **Qaror / vaziyat:** `/2fa` ikki rejimda ishlaydi: tasdiqlangan TOTP faktori bo'lmasa — `enroll` (QR + «Maxfiy kalit»; kod to'g'ri kiritilgach faktor `verified` bo'ladi), bo'lsa — `challenge` (faqat 6 xonali kod). 2026-12-27 tekshiruvida ikkala admin akkauntda ham faktor allaqachon `verified` bo'lgani uchun sahifa QR/kalit emas, faqat kod maydonini ko'rsatdi — bu xato emas.
- **Nega:** TOTP siri faqat ulash paytida bir marta beriladi (aks holda sahifani ochgan har kim hisobni o'g'irlay olardi). Tekshirildi: Admin API `/factors` va foydalanuvchi `GET /auth/v1/user` → `factors[].status: verified`; `reset_mfa` dan keyin `POST /auth/v1/factors` → `totp.qr_code` + `totp.secret` (32 belgi). Brauzer generatori (totp.danhersam.com) kalitni saqlamaydi — app.js kalitni faqat URL hash/query'dan o'qiydi, localStorage yo'q → `/2fa` dagi «Ochish» havolasi kalitni `#<kalit>` orqali beradi (hash serverga yuborilmaydi).
- **Muqobil:** Challenge ekranida ham kalitni ko'rsatish (xavfsizlikka zid); reset yo'riqnomasini faqat README da qoldirish (tekshiruvchi sahifada adashadi — endi hint ichida `node scripts/reset_mfa.mjs <email>` va brauzer generatoriga havola bor).
- **Tekshiruv savoli:** Nega `/2fa` ikkinchi kirishda QR ko'rsatmaydi va «kalit yo'qolgan» akkaunt qanday qayta ulanadi?
- **Holat:** needs review

<!-- Format:
## YYYY-MM-DD — <Mavzu> (masalan: SQLite va PostgreSQL)
- **Faza / stage:**
- **Qaror / vaziyat:** nima bo'ldi
- **Nega:** oddiy tilda tushuntirish
- **Muqobil:** nima tanlanmadi va qachon u yaxshiroq bo'lardi
- **Tekshiruv savoli:** ...
- **Holat:** needs review | understood
-->
