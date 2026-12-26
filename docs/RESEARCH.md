# Research

> Faza 2. Har bir fakt manba havolasi va tekshirilgan sana bilan. Faktlar va fikrlar alohida.

- **Sana:** 2026-12-18 · **Holat:** v0.2 — Faza 2 yakunlandi: D1–D9 tasdiqlandi, aksent rang tanlandi (ko'k #0B57D0)

## 0. Research kerak bo'lgan qarorlar

`docs/OPEN_QUESTIONS.md` (#12–#15) va `docs/PRD.md` asosida Faza 2 da tekshiriladigan qarorlar:

| ID | Qaror | Savol | Javob qayerda |
|---|---|---|---|
| D1 | Muvaffaqiyat mezonlari | Bunday saytlar odatda qanday ishlaydi, qanday ko'rsatkichlar kuzatiladi? | §1, §2.3, §5 |
| D2 | Dizayn yo'nalishi | Yetakchi savdo markazi saytlari qanday tuzilgan va ko'rinadi? | §1, §5 |
| D3 | Demo 8 kategoriya | O'xshash kataloglarda qanday kategoriyalar bor? | §1, §5 |
| D4 | Analitika chuqurligi | Qanday voqealar va hisobotlar yetarli? | §2.3, §5 |
| D5 | Interaktiv qavat xaritasi | SVG, Leaflet, Mapbox yoki Konva? | §2.1, §5 |
| D6 | Stack (frontend/backend/DB) | Next.js + PostgreSQL va muqobillar? | §3, §5 |
| D7 | Hosting va bepul limitlar | Vercel, Cloudflare, Supabase, Neon, Turso | §3.3–3.4, §5 |
| D8 | Ikki til + lotin/kirill qidiruv | Qanday usul? | §2.2, §5 |
| D9 | Auth va rollar | Supabase Auth yoki boshqa? 2FA? | §3.2, §5 |

## Qanday tadqiq qildim (metod)

- Qidiruv tizimlari ishlamadi: DuckDuckGo captcha berdi, Bing o'zbekcha so'rovlarga natija bermadi (2026-12-18). Shuning uchun **rasmiy sahifalarni to'g'ridan-to'g'ri** yukladim: savdo markazlari saytlari, kutubxonalarning GitHub sahifalari, rasmiy hujjatlar va narx/limit sahifalari.
- Ishonch darajasi: rasmiy hujjat va rasmiy narx sahifasi > jonli sayt > blog/maqola (blog o'qilmadi). AI xotirasiga tayanilmadi — hamma raqam 2026-12-18 da sahifadan olindi.
- Ochilmagan manbalar (qo'lda tekshirish kerak): `samarkanddarvoza.uz`, `tashkentcitymall.uz`, `tashkentcity.uz`, `megaplanet.uz` — fetch xato berdi; `rivieramall.uz` — domen sotilmoqda.

## 1. O'xshash loyihalar (bizning loyihaga eng yaqin saytlar)

| Loyiha | Havola | Nimasi yaxshi (bizga namuna) | Nimasi yomon (bizga saboq) |
|---|---|---|---|
| **Compass Mall** (Toshkent, O'zbekiston) | https://compassmall.uz/ | Mahalliy TRC sayti: "Магазины", "Фудкорт", "Развлечения", "Кинотеатр", "Карта молла" (mall xaritasi), "Акции и События", qidiruv, ish vaqti (10:00–22:00), manzil, aloqa. Bizning loyihaga eng yaqin mahalliy namuna. | Faqat rus tilida (til almashtirish ko'rinmadi); interaktiv qavat xaritasi va filtrlar ko'rinmadi; ©2022 — yangilanmagan ko'rinadi. |
| **Magic City** (Toshkent, O'zbekiston) | https://magiccity.uz/ | Uzb/rus/eng til almashtirish; "Карта парка" (xarita); "Шопинг" bo'limi; "Новости и Акции"; ish vaqti. | Bu ko'ngilochar park, do'konlar katalogi/xaritasi bizning ma'noda emas; ©2021. Bizga qisman mos. |
| **Mall of America** (AQSh) | https://www.mallofamerica.com/ | "Directory + Map", "Deals + Promotions", "Coupon Books", "MOA Insiders" (loyalty), qidiruv, 9 tilli almashtirish; do'kon kartochkasida kategoriya + manzil ("112 South Avenue"). | Juda katta portal (tadbirlar, mehmonxona, chiptalar) — 30 do'konlik demo uchun ortiqcha. |
| **The Dubai Mall** (BAA) | https://thedubaimall.com/ | "Shop / Offers / Events / Mall Map"; tayyor kategoriyalar (Fashion – Men/Women/Children, Beauty & Fragrances, Electronics, Home, Toys); qidiruv (All/Shop/Offers/Events); ko'p til; "E-Services/Tenants' Portal" (ijarachilar portali). | Kontent juda og'ir, premium brendlarga qaratilgan; ijara portali alohida tizim. |
| **Chadstone** (Avstraliya) | https://www.chadstone.com.au/ | "Search Everything" (hammasidan qidiruv), "Centre map", "Opening hours", "What's On" (yangiliklar/aksiyalar), "Shopping / Dining / Entertainment", "Car parks". | Sahifa juda katta (HTML ~1.7 MB) — demo uchun ortiqcha. |
| **Westfield** (12 mamlakat) | https://www.westfield.com/ | Global brend: mamlakat tanlash, 60 ta markaz; har bir markaz alohida sahifa. | Bitta markaz uchun bitta sayt kerak — global portal tuzilmasi ortiqcha. |

**Faktlardan kelib chiqadigan umumiylik:** yetakchi saytlarda qidiruv yuqorida turadi ("Search Everything"); katalog kategoriyalari kiyim turi + jins bo'yicha (Men/Women/Children, Beauty & Fragrances, Electronics, Home, Toys); xarita ("Directory + Map", "Mall Map", "Карта молла") alohida va ko'rinadigan joyda; aksiyalar alohida bo'lim ("Deals/Offers", "Акции и События"); do'kon kartochkasida nom + kategoriya + joylashuv; ish vaqti, manzil va aloqa doim ko'rinadi; til almashtirish bor (Magic City: uzb/rus/eng; Dubai Mall: bir necha til).

## 2. Qiyin qismlar va ularni hal qilish usullari

### 2.1 Interaktiv qavat xaritasi — usullar (D5)

| Usul | Qanday ishlaydi | Afzalligi | Kamchiligi | Manba (2026-12-18) |
|---|---|---|---|---|
| **Inline SVG + `svg-pan-zoom`** | Qavat rejalari `<svg>` ichida `<polygon>`/`<path>` zonalar sifatida (har biri `data-store-id` bilan); kutubxona sichqoncha scroll, double-click va sudrash (pan) hodisalarini qo'shadi, JS API, `onPan`/`onZoom`, ekranda zoom tugmalari bor; inline SVG va `object`/`embed` bilan ishlaydi; litsenziya BSD-2-Clause; ~2.0k yulduz. | TZ dagi "SVG polygons, store_id" ga to'g'ridan-to'g'ri mos; yengil; har bir zonani React/DOM da bosish va rang berish oson; oflayn ishlaydi. | Pan/zoom ni o'zimiz sozlashimiz kerak (chegaralar, mobil pinch); kutubxona 3.5.x (eski, lekin barqaror). | github.com/bumbu/svg-pan-zoom |
| **`react-svg-map`** | React komponentlari: `SVGMap` va `RadioSVGMap` (klaviatura bilan boshqariladigan radio-tugma semantikasi); `onChange(location)`, `onLocationMouseOver/Out/Move`, `onLocationFocus/Blur`; v2 dan xarita alohida `@svg-maps/*` paketda yoki o'z obyektimiz (`locations` ro'yxati); MIT litsenziya; 242 yulduz. | Tayyor React hodisalari va accessibility (`RadioSVGMap`); o'z qavat rejamizni `locations` obyekti sifatida beramiz. | Tayyor O'zbekiston/savdo markazi xaritasi yo'q — qavat rejasini o'zimiz chizamiz; pan/zoom yo'q (kerak bo'lsa qo'shimcha). | github.com/VictorCazanave/react-svg-map |
| **Leaflet + `CRS.Simple` + `ImageOverlay`** | To'liq xarita kutubxonasi; `crs` sozlamasi bor (default EPSG3857), `ImageOverlay` qatlami rasmni belgilangan chegaraga qo'yadi; tekis (geografik bo'lmagan) xaritalar uchun `CRS.Simple` ishlatiladi. | Tayyor pan/zoom, marker, popup, mobil pinch; rasmli rejani tez ulash mumkin. | Qo'shimcha kutubxona (~150 KB); SVG zonalarni Leaflet ichida boshqarish o'ziga xos; TZ dagi "store_id bilan SVG polygon" dan uzoqlashadi. | leafletjs.com/reference.html |
| **Mapbox GL JS `image` source** | Style spec da `image` manbasi bor: "georeferenced static image (PNG/JPEG) projected over a specified bounding box" — `url` va `coordinates` (burchaklar lng/lat) talab qiladi; skanerlangan reja/overlay uchun. | Kuchli zoom/render; rasmli reja ustiga istalgan qatlam. | Mapbox hisobi va access token kerak; bizning "rangli SVG zona" talabiga mos emas. | docs.mapbox.com/style-spec/reference/sources/ |
| **Konva / `react-konva` (canvas)** | React uchun canvas kutubxonasi: "drawing complex 2D graphics", "Floor plan and seat reservation map — interactive geometry at scale". | Juda ko'p geometriya uchun tez. | Canvas — DOM emas: matn, accessibility, SEO va oddiy CSS hover qiyinroq; bizga ortiqcha. | konvajs.org/docs/react/ |

**Xulosa (fakt):** bizning talab uchun eng mos — **inline SVG + `svg-pan-zoom`** (yoki pan/zoom ni o'zimiz yozish); `react-svg-map` — tayyor React hodisalari kerak bo'lsa; Leaflet `CRS.Simple` — zaxira variant.

**TZ tekshiruvi (mobil va kompyuter — D5 savoliga javob):** "faqat mobil uchun" degani emas. TZ §2: "Телефон, планшет ва компьютерда тўғри ишлаш"; TZ §6: "mobile-first, SEO учун серверда рендерлаш"; TZ §8: "360 px дан бошлаб мобил экранларда, асосий браузерларда ишлаш; клавиатура ва экран ўқигич учун асосий қулайликлар". Ya'ni: avval mobil (mobile-first), lekin planshet va kompyuterda ham to'liq ishlaydi; sichqoncha, sensor (touch) va klaviatura bilan. Inline SVG + svg-pan-zoom ikkala holatda ham ishlaydi (sichqoncha scroll/double-click/pan va mobil touch). (TZ §2, §6, §8; 2026-12-18)

### 2.2 Ikki til va lotin/kirill qidiruv (D8)

- **Fakt:** TZ ikki til (o'zbek lotin + rus) va kirill yozuvidagi qidiruvni talab qiladi (TZ §6).
- **Taklif (fikr, manba topilmadi):** qidiruv uchun matnni normallashtirish — kichik harflar + o'zbek kirill harflarini lotinga o'giruvchi mapping jadvali (а→a, б→b, ... ў→o', қ→q, ғ→g', ҳ→h) + so'rovni ham shu funksiyadan o'tkazish; bazada `ILIKE '%...%'` yoki PostgreSQL trigram (`pg_trgm`). Tayyor kutubxona qidiruvi captcha tufayli tekshirilmadi — o'z mapping jadvali (kichik, testlanadigan) taklif qilinadi.

### 2.3 Analitika ko'rsatkichlari (D4)

- **Fakt (TZ §3, §10):** TZ analitikada "сайт ташрифлари, қидирув, карточка, алоқа босишлари — кун/ҳафта/ой кесимида ҳисобот" va KPI: "дўкон қидируви → карточка очиш, карточка → алоқа босиш, акция кўриш, QR орқали кириш, контенти тўлиқ дўконлар улуши, харитада хатолар сони" ni sanaydi.
- **Taklif (fikr):** MVP da minimal voqealar jadvali: `search` (so'rov + natija soni), `store_card_view`, `contact_click` (telefon/Telegram), `promo_view`, `map_open`, `floor_switch`; hisobot kun/hafta/oy. QR va boshqa KPI — 2-bosqich. Uchinchi tomon analitika vositasi (Plausible/Umami/GA) bu fazada tekshirilmadi — Faza 3 da kerak bo'lsa qaror qilinadi.

### 2.4 Telegram bot (MVP dan tashqarida)

2-bosqichga qoldirilgan (`decisions.md`, 2026-12-18) — bu fazada tadqiq qilinmadi.

### 2.5 Dizayn ranglari — qo'shimcha research (D2, dasturchi topshirig'i 2026-12-18)

Brave qidiruv natijalari va rasmiy manbalar (NN/g, WCAG/WebAIM) asosida; 2026-12-18:

- **Minimal paletaning asosi — neytral + bitta aksent:** "A minimalist color palette uses a small set of restrained colors, usually neutrals plus one accent, to support clarity and visual hierarchy"; "Choose one accent and apply it consistently to key actions (CTAs, links, selected states)" (Colortion, Brave natijasi, 2026-12-18). "The more colors you introduce, the harder it can be to balance and enforce visual hierarchy... start with two or three colors" (Nielsen Norman Group, "Using Color to Enhance Your Design", 2021-06-06).
- **60-30-10 qoidasi:** NN/g misoli — Apple News ilovasida oq/kulrang (60%), ko'k (30%) va pushti aksent (10%) ishlatilgan; aksent faqat CTA va muhim havolalarga ajratilgan (NN/g, 2021-06-06). Ranglar izchil bo'lishi kerak: bitta rang bir joyda CTA, boshqa joyda ogohlantirish bo'lmasin (NN/g).
- **Rang ma'nolari haqida:** NN/g "there is little real research that prove" rang ma'nolari haqidagi da'volarni — shuning uchun rangni asosan funksiyaga (CTA, aktiv holat, xato) qarab tanlash kerak (NN/g, 2021-06-06).
- **Kontrast (WCAG 2.2 SC 1.4.3, Level AA):** oddiy matn kamida **4.5:1**, katta matn (18pt yoki 14pt qalin ≈ 24px / 18.5px) kamida **3:1**; WCAG 2.1: grafik va UI komponentlar (masalan input chegarasi) uchun **3:1**; AAA: 7:1 / 4.5:1 (W3C WCAG 2.2 Understanding 1.4.3, updated 2026-11-16; WebAIM Contrast Checker, 2026-12-18).
- **Amaliy misol paletrasi:** "#111111, #F7F7F5, #E5E5E2, #C1272D — Black, paper white, soft gray and one red accent" (Hook Agency, "Minimalist Color Palettes: 20 Schemes With Hex Codes", Nov 5, 2026, Brave natijasi). "Soft off-white backgrounds with charcoal text are the safest foundation" (Media.io, Mar 12, 2026, Brave natijasi). "Bold accents like cobalt, emerald, or red stand out cleanly, while muted accents like navy, forest green, and burgundy feel more premium" (Colortion, Brave natijasi).
- **Nomzod ranglar kontrasti (WCAG formulasi bo'yicha o'zimiz hisobladik, 2026-12-18):** #C1272D (qizil) — 5.44:1 (#F7F7F5 fonda) / 5.84:1 (oq fonda); #0B57D0 (ko'k) — 5.95 / 6.39; #0A7B3E (yashil) — 2.72 / 2.92 (AA oddiy matnga O'TMAYDI); #B8860B (oltin) — 3.03 / 3.25 (faqat katta matn/ikonka uchun); #111111 — 17.6 / 18.88; #5B4636 — 8.25 / 8.85. Tekshirish vositasi: WebAIM Contrast Checker.
- Material Design sahifalari JS talab qildi (o'qilmadi) — bu bo'lim NN/g, WCAG/WebAIM va Brave natijalariga asoslangan.

### 2.6 Ijarachi akkauntlarini yaratish (Q3)

- **Supabase Auth "Users" (updated 2026-10-23):** "You can invite someone to create an account by sending them an invitation email. The invited user receives an email containing a link that, when clicked, confirms their email address and lets them finish setting up their account (for example, by setting a password). Inviting a user is an admin action" — Dashboardda: Authentication > Users > Add user > Send invitation; yoki server tomonda Auth Admin API `inviteUserByEmail()` (secret key bilan; `data` — user_metadata va `redirectTo` berish mumkin). "Invitation links expire after the duration configured in Email OTP Expiration, which defaults to 1 hour"; muddati o'tsa — qayta taklif yuborish mumkin.
- **`inviteUserByEmail` reference:** "Sends an invite link to an email address" (parametrlar: `email`, `options`).
- **Passwords guide (updated 2026-12-16):** email+parol bilan kirish (`signInWithPassword`); taklif havolasi orqali kelgan foydalanuvchi parolini o'zi o'rnatadi.
- **Tavsiya (saytdan foydalanuvchi uchun qulay):** admin panelda "Ijarachi qo'shish" → email kiritiladi → Supabase taklif xati yuboradi → ijarachi havolani bosib o'z parolini o'rnatadi → kabinetga kiradi. Admin parol o'ylab topmaydi, foydalanuvchi o'zi xohlagan parolni tanlaydi; havola 1 soatda eskirsa "Qayta taklif" tugmasi. Demo uchun: email xizmati sozlanmagani sababli demo ijarachi akkauntlari Dashboard orqali oldindan yaratiladi (README da ko'rsatiladi) — ASSUMPTION.

## 3. Stack va vositalar

### 3.1 Frontend/backend framework (D6)

| Variant | Afzalligi | Kamchiligi | Narx / bepul limit | Manba |
|---|---|---|---|---|
| **Next.js 16 (App Router)** | "React framework for building full-stack web applications"; App Router (React 19 / Server Components); SSR/SSG → SEO; sahifa routing va API Route Handlers bitta loyihada; hujjatda "Latest v16.5.3". | O'rganish egri chizig'i; server komponentlar tushunchasi yangi. | Ochiq kod (MIT), bepul; hosting Vercel/Cloudflare da. | nextjs.org/docs (2026-12-18) |

Boshqa frameworklar (SvelteKit, Astro, Remix) bu fazada chuqur tekshirilmadi — TZ tavsiyasi (Next.js/React) va vaqt chegarasi (9 kun) hisobga olinib, Next.js asosiy nomzod sifatida qoldirildi (fikr, §5).

### 3.2 Database, auth, storage (D6, D9)

| Variant | Afzalligi | Kamchiligi | Bepul limit (2026-12-18) | Manba |
|---|---|---|---|---|
| **Supabase (Postgres + Auth + Storage + RLS)** | Bitta joyda DB, Auth (email/parol, magic link, OTP, OAuth, SSO, MFA — TOTP/telefon), fayl saqlash, JWT + Row Level Security (RLS — qator darajasidagi ruxsat); "custom access token hook" bilan rollar JWT ga qo'shiladi. | Bepul loyiha 1 hafta harakatsizlikdan keyin "paused" bo'ladi; 500 MB DB; shared CPU. | 2 faol loyiha; 50,000 MAU; 500 MB DB; 5 GB egress; 1 GB fayl; API so'rovlari cheksiz; 500 MB RAM. | supabase.com/pricing; supabase.com/docs/guides/auth (updated 2026-11-11) |
| **Neon (serverless Postgres)** | 100 ta loyiha; "scale to zero"; DB branching. | Auth va fayl saqlash alohida kerak (Supabase Auth kabi tayyor auth yo'q). | 100 loyiha; 100 CU-hrs/oy har loyihaga; 1 GB storage/loyiha; 5 GB egress/loyiha; 2 CU (8 GB RAM) gacha. | neon.com/pricing |
| **Turso (SQLite)** | Yengil SQLite; 100 DB; katta o'qish/yozish limiti. | Alohida auth kerak; "Turso is now part of Supabase" banneri — kelajagi Supabase bilan bog'liq. | 100 DB; 5 GB storage; 500 mln o'qish/oy; 10 mln yozish/oy; 3 GB sync. | turso.tech/pricing |

### 3.3 Hosting (D7)

| Variant | Afzalligi | Kamchiligi | Bepul limit (2026-12-18) | Manba |
|---|---|---|---|---|
| **Vercel Hobby** | Next.js uchun "native" (bir kompaniya); git push → deploy; preview URL. | Hobby limitdan oshsa Vercel jamoani to'xtatishi mumkin ("can pause a Hobby team"); bir vaqtda 1 ta deploy. | Limitlar: 200 loyiha; kuniga 100 deploy; 45 daqiqa build; 100 MB statik fayl; 120 s proxied request. Fair-use oylik yo'riq: Fast Data Transfer 100 GB; Function Invocations 1 mln; Fast Origin Transfer 10 GB; Active CPU 4 soat; Provisioned Memory 360 GB-h; Image Optimization 5K/oy. "Fair use" misollari orasida ecommerce va marketing saytlari bor. | vercel.com/docs/limits; vercel.com/docs/limits/fair-use-guidelines (last updated 2026-12-15) |
| **Cloudflare Pages + Workers (Functions)** | Cheklanmagan trafik (Pages); 500 build/oy; Functions Workers kvotasiga kiradi. | Workers Free — kuniga 100,000 so'rov, CPU 10 ms/so'rov; Next.js SSR ni moslashtirish qo'shimcha ish (vaqt yo'q). | Pages: 500 build/oy, 1 build/vaqt, 20,000 fayl, 25 MiB/fayl, 100 domen/loyiha. Workers Free: 100,000 so'rov/kun, 10 ms CPU, 50 subrequest. | developers.cloudflare.com/pages/platform/limits/ (updated 2026-11-28); developers.cloudflare.com/workers/platform/limits/ (updated 2026-12-17) |

### 3.4 Variantlarni solishtirish (bizning holat uchun)

| Variant | Tarkibi | Bizning holatga mosligi | Baho (fikr) |
|---|---|---|---|
| **A (tavsiya)** | Next.js + **Supabase** (Postgres + Auth + Storage) + **Vercel Hobby** | 30 do'kon demo: DB ~bir necha MB (500 MB limit yetarli); rasmlar ~1 GB limitga sig'adi; 50k MAU yetarli. | Eng tez yo'l: DB, auth, fayl saqlash, ruxsatlar (RLS) bitta bepul platformada; MVP 9 kunda bajariladi. |
| **B** | Next.js + **Neon** Postgres + Vercel Hobby | DB 1 GB, 100 CU-h/oy — demo uchun yetarli; Auth va rasmlar alohida qilinadi. | Yaxshi muqobil, lekin auth va storage ni qo'lda qurishga vaqt ketadi. |
| **C** | Next.js (Cloudflare Pages/Workers) + Turso/Supabase | Workers 10 ms CPU va SSR moslashtirish qo'shimcha ish. | Vaqt chegarasi sababli tavsiya etilmaydi. |

## 4. AI modellar / API lar

MVP doirasida AI funksiyalari yo'q (TZ da AI talabi yo'q) — bu bo'lim hozircha kerak emas.

## 5. Tavsiya (fikr — fakt emas; dasturchi tasdiqlashi kutilmoqda)

- **D1 — muvaffaqiyat mezonlari:** tasdiqlandi (dasturchi, 2026-12-18).
- **D2 — tajriba va dizayn:** yuqorida qidiruv; "Xarita" va "Do'konlar" birinchi darajali; kategoriya chiplari; aksiyalar alohida bo'lim; do'kon kartochkasida nom+kategoriya+qavat+joylashuv+aloqa; ish vaqti/manzil/aloqa doim ko'rinadi; uz/ru til almashtirish; minimalistik premium uslub — tasdiqlandi (2026-12-18).
- **D2 — ranglar (qo'shimcha research, 2026-12-18):** 60-30-10: ~60% oq/issiq oq fon (#F7F7F5), ~30% to'q neytral (matn/footer — #111111), ~10% bitta aksent faqat CTA/havola/aktiv holatlarga. Variantlar: (A) qizil #C1272D (5.44:1); (B) ko'k #0B57D0 (5.95:1); (C) oltin #B8860B (3.03:1 — faqat katta matn). **Tanlandi: (B) ko'k #0B57D0 (dasturchi, 2026-12-18).**
- **D3 — kategoriya:** 9 ta: 8 ta maxsus + "Boshqa" (boshqa yo'nalishlar uchun) — dasturchi qarori 2026-12-18.
- **D4 — analitika:** minimal voqealar (search, store_card_view, contact_click, promo_view, map_open, floor_switch) + kun/hafta/oy hisobot; tasdiqlandi (2026-12-18).
- **D5 — xarita:** inline SVG polygonlar + `svg-pan-zoom` (yoki kichik o'z pan/zoom); har bir zonada `data-store-id`, tanlangan do'kon `fill` rangi bilan ajraladi; telefon, planshet va kompyuter brauzerlarida ishlaydi (TZ §2, §6, §8). Zaxira: Leaflet + CRS.Simple + ImageOverlay. Mapbox/Konva — ortiqcha. Tasdiqlandi (2026-12-18).
- **D6/D7 — stack va hosting:** Next.js (App Router) + **Supabase** (Postgres + Auth + Storage) + **Vercel Hobby** — tasdiqlandi (2026-12-18). Ogohlantirish: Supabase free loyiha 1 hafta harakatsizlikdan keyin "paused" bo'ladi — demo oldidan ochib qo'yish kerak; Vercel Hobby limitlari (100 GB transfer, 1 mln function invocation/oy) demo uchun yetarli, lekin oshib ketsa to'xtatilishi mumkin.
- **D8 — qidiruv:** matnni normallashtirish + kirill→lotin mapping jadvali + `ILIKE`/trigram; tasdiqlandi (2026-12-18).
- **D9 — auth va rollar:** Supabase Auth (email+parol); rollar: superadmin, kontent-menejer, ijarachi; 2FA (TOTP) Supabase MFA orqali — MVP ga kiradi (Must), keyinga qoldirilmaydi (dasturchi, 2026-12-18).
- **Q3 — ijarachi akkauntlari:** admin taklifnomasi (email) orqali — `RESEARCH.md` §2.6.
- **Q4 — demo do'kon nomlari:** o'zbekcha o'ylab topilgan nomlar (dasturchi, 2026-12-18).

## 6. UI/UX benchmark: savdo markazlari saytlari (2026-12-19)

> Faza 3 da UI/UX yo'nalishi yetarlicha chuqur o'rganilmagan edi (faqat rang va kontrast, §2.5). Dizayn sayqali oldidan qayta izlanish: 5 ta yirik savdo markazi sayti + 1 ta xarita platformasi web-fetch orqali ko'rildi (2026-12-19). Sahifalarning matn qismi olindi; vizual qismini dasturchi brauzerda ko'radi (§6.3).

### 6.1 Faktlar — sayt sayt

- **Mall of America** (mallofamerica.com; /directory) — menyu vazifalar bo'yicha: Shop / Dine / Play / Things to Do / Plan Your Trip; «Find Your Way: Directory + Map» alohida band. Directory: qidiruv + tur tanlash (Shopping / Dining / Attractions), **A–Z indeks**, «Categories / List / Map» ko'rinish almashtirgichi; do'kon kartochkasida rasm/logo, kategoriya yorlig'i, joylashuv («346 South Avenue»), sevimlilar belgisi, nishonlar («MOA Ribbon», «Gift Cards»). «Today's Hours» + «Open» holati. Footer: manzil, telefon, katta menyu, «Back to top».
- **Dubai Mall** (thedubaimall.com) — do'konlar uchun gorizontal kategoriya chiplari (Electronics, Fashion – Children, Beauty & Fragrances, Fashion – Men, Fashion – Women, Home, New Stores, Toys); «In the spotlight» / «Top picks» karusellari; qidiruv overlay'i bo'limlar bilan (All / Shop / Offers / Events + jonli sonlar); «Plan Your Visit»: Opening hours, Getting here, **Mall Map**, Parking; katta editorial bloklar («Fashion Avenue — Redefining luxury» + Explore more); til tanlash (AR/EN), newsletter.
- **Westfield London** (westfield.com/united-kingdom/london) — yuqori menyu: Shops, Eat & Drink, Entertainment, Health & Wellness, Luxury, What's on, Offers, Opening hours, Getting here, Parking, **Map of the centre**, Services. Hero — editorial kartalar («Reasons to visit this Christmas»); do'konlar to'rida brend logotipi + **holat va qavat kartochkada** («Closed level 1»); filtrlar gorizontal matn-tab (Fashion, Bags & accessories, Footwear, Fitness); xizmatlar ikonka-kartalar (Parking 4 000 joy, Gift card, Guest Services, Wi-Fi).
- **Meadowhall** (meadowhall.co.uk) — yuqori vazifalar: Shops, Restaurants, Offers, What's on, **Directions & Map**, Opening times; aksiya kartochkalari: «Offer» yorlig'i + sarlavha + qisqa shart; «Getting Here / Getting Around» bloklari.
- **Mappedin** (mappedin.com; Simon Property, American Dream kabi tarmoqlar xaritalari) — xarita qobiliyatlari: joy qidirish, qavatlararo yo'l, kategoriya filtri, step-free (nogironlar aravasi uchun) yo'l, analytics.

### 6.2 Xulosa — bizning saytga ko'chiriladigan naqshlar (fikr, fakt emas)

1. Kartochkada uchta kontekst: **kategoriya + qavat/joylashuv + holat/ish vaqti** (Westfield uslubi).
2. **Ro'yxat ↔ xarita** ikki ko'rinish; bizda `/dokonlar` va `/xarita` bor — o'zaro havolalar kuchaytiriladi.
3. Aksiya kartasi: **muddat yorlig'i + sarlavha + qisqa shart + do'kon havolasi** (bizda bor; tipografik ajratish kerak).
4. Hero: bitta katta sarlavha + 1–2 CTA; aksent faqat CTA/tanlovda (60-30-10 saqlanadi).
5. Bosh sahifada **xizmat bloklari ikonkalar bilan**: ish vaqti, manzil, xarita, aloqa.
6. Xarita sayqali: yo'lakcha foni/ramka, legenda, qavat nishoni, kattaroq yozuv.
7. Foto yo'q (ASSUMPTION-3) → har do'kon uchun **deterministik muqova** (bosh harf + yumshoq gradient) real fotogacha.

### 6.3 Dasturchi o'zi ko'radi (screenshot kutiladi)

- https://www.mallofamerica.com/ va https://www.mallofamerica.com/directory — katalog/directory naqshlari
- https://thedubaimall.com/ — premium hero va chiplar
- https://www.westfield.com/united-kingdom/london — do'konlar to'ri, holat/qavat, xarita bandi
- https://www.meadowhall.co.uk/ — aksiyalar va vazifa-menyu
- https://www.mappedin.com/ — xarita vendor
- Mahalliy (web-fetch ochilmadi — brauzerda oching): https://tashkentcitymall.uz/ , https://samarqanddarvoza.uz/

### 6.4 Dasturchi fikrlari va SQB AI tahlili (2026-12-21)

Dasturchi skrinshotlari bo'yicha baholar:
- Mall of America — yoqmadi («eski zamon dizayni»);
- **Dubai Mall — ma'qul: oq + qora kombinatsiya yoqdi** (TZ: «zamonaviy, minimalistik, premium — ko'zni chalg'itmaydigan»; ASSUMPTION-11 palitrasi shunga mos);
- Westfield — yoqmadi;
- Meadowhall — eski ko'rinish, lekin **animatsiyalar yoqdi** (skroll bo'yicha chiqadigan effektlar);
- Mappedin — bizga kerak emas (binolarni xaritalash platformasi);
- Mahalliy 2 sayt dasturchida ham ochilmadi.

**SQB AI (https://ai.sqb.uz/en/careers?vacancy=data-scientist) — HTML/CSS tahlili (2026-12-21, curl bilan):**
- Ranglar: deyarli monoxrom — `#0a0a0a`, `#262626`, `#111827`, och neytral `#efeff1`, `#ebeaee`, `#9ca3af`; juda kam semantik ranglar (yashil `#10b981`, qizil `#be123c`, sariq, moviy);
- Shriftlar: **Inter Tight** (sarlavhalar), **Inter** (matn), **General Sans** (brend), **Geist Mono** (yorliqlar);
- Harakat: 24 `@keyframes`, 35 `animation`, 163 `transition`; scroll-reveal: `.reveal:not(.is-in){opacity:0}` → `.reveal.is-in{animation: 1s cubic-bezier(.215,.61,.355,1) backwards revealRise}`; `@keyframes revealRise{0%{opacity:0;transform:translateY(36px)} to{opacity:1;transform:none}}`;
- Rasmlar `filter: saturate(.55)` bilan bir xil uslubga tushirilgan.

**Xulosa:** premium hissi rangdan emas — kontrast ritmi (oq ↔ qora bandlar), tipografik ierarxiya (katta sarlavha + mono/uppercase yorliqlar), harakat (reveal/hover) va aksent intizomidan (bitta accent juda kam ishlatiladi) keladi.

### 6.5 Rasmlar: variantlar va tavsiya (2026-12-21, dasturchi so'rovi)

Sayt hozircha rasmsiz ishlaydi: do'kon kartochkasida monoxrom gradient + monogramma muqova (deterministik), xarita — SVG. Rasmlar majburiy emas; qo'shsak, variantlar:

1. **Bepul stok — tavsiya (litsenziya aniq):** Unsplash (unsplash.com), Pexels (pexels.com) — bepul, tijorat uchun ruxsat; har rasm ostidagi litsenziyani tekshirish. Qidiruv iboralari: `minimalist clothing store interior`, `sneakers on shelf minimal`, `cosmetics shelf minimal`, `shopping mall interior black and white`, `coffee shop counter minimal`, `jewelry display minimal`, `sportswear store interior`. Qoida: brend logotipi ko'rinmasin, katta yuz bo'lmasin, keng kadr; saytda `filter: saturate(.55)` bilan bir xil ohangga keltiramiz (SQB AI uslubi).
2. **Bepul AI generatorlar:** Google AI Studio / Gemini (gemini.google.com), Microsoft Designer / Bing Image Creator (designer.microsoft.com), Ideogram (ideogram.ai). Matn/logotip so'ramang; watermark va foydalanish shartlarini tekshiring.
3. **Hozircha rasmsiz — tavsiya (1-bosqich):** monoxrom gradient muqovalar + monogramma dizaynning o'ziga yetadi; real fotolar keyin ijarachilardan (`stores.photo_url`).

**AI prompt namunasi — hero fon (16:9):**
`Black and white editorial photograph of a modern minimalist shopping mall interior, wide angle, soft daylight, clean lines, high ceilings, empty space, no people, no text, no logos, premium magazine style, subtle grain`

**AI prompt namunasi — kategoriya muqovasi (4:3):**
`Desaturated minimal still life of folded neutral-tone clothing on a plain background, soft studio light, editorial fashion photography, no text, no logos, lots of negative space`

**AI prompt namunasi — aksiya banneri (16:9):**
`Monochrome editorial photo of shopping bags on a clean concrete background, soft shadows, minimal composition, no text, no logos`

**Tavsiya:** 1-bosqichda **(3) rasmsiz** boshlaymiz; agar hero/kategoriyalar uchun jonliroq ko'rinish kerak bo'lsa — hero uchun 1 ta keng kadr va 8 kategoriya uchun bir uslubdagi 8 rasm (1- yoki 2-variantdan). Do'kon kartochkasi fotolari — keyinroq ijarachilar tomonidan.

### 6.6 Tungi rejim (dark mode) kerakmi? — izlanish (2026-12-21, dasturchi so'rovi)

**Faktlar (manbalar bilan):**

- **NN/g** (Raluca Budiu, 2020-02-02): ko'rish qobiliyati normal (yoki ko'zoynak bilan tuzatilgan) odamlarda **yorug' rejimda vizual unumdorlik yaxshiroq** (qora matn oq fonda; ayniqsa kichik matnda); katarakta kabi kasalliklari bor ayrim odamlarda qorong'i rejim yaxshiroq bo'lishi mumkin; uzoq o'qishda yorug' rejim miyopiya bilan bog'liq bo'lishi mumkin. Tavsiya: **tez-tez ishlatiladigan** ilovalar va uzoq o'qiladigan saytlar dark mode taklif qilsin; OS API (`prefers-color-scheme`) bo'lsa undan foydalansin. Dark mode kam yorug'lik chiqaradi (OLED batareya).
- **web.dev** (Thomas Steiner, 2019-06-27): `prefers-color-scheme` media feature + `color-scheme` CSS/meta; naqsh — CSS o'zgaruvchilari (tokenlar) ikki to'plam, `@media (prefers-color-scheme: dark)` da almashtiriladi; qiyinchiliklar: rasmlar/ikonkalar, kontrastni qayta tekshirish, toza qora emas, foydalanuvchi tanlagichini saqlash.

**Bizning holat (tahlil):**

- Sayt — katalog/xarita/aksiya ma'lumotlari uchun qisqa, vazifaga yo'naltirilgan sessiyalar (xaridor uzoq o'qimaydi); TZ talabi yo'q; uslub — «minimalistik oq-qora».
- Tokenlar CSS o'zgaruvchilarida, lekin **xarita ranglari (polygon fill/stroke)** va **kartochka muqova gradientlari** hozircha kodda hex — dark mode uchun ularni tokenlarga ko'chirish va aksentni qorong'i fonda almashtirish kerak (#0B57D0 qora fonda ~3:1 — kichik matnga yetmaydi); sayqalli qilish vaqt oladi (deadline 27 dek; Stage 3–5 qolgan).

**Tavsiya: hozircha qo'shmaymiz (light-only).** Sabab: (1) NN/g — normal ko'rishda light mode unumdorligi yaxshiroq, sayt vazifaga yo'naltirilgan; (2) TZ va tanlangan oq-qora yo'nalish; (3) auth/admin/2FA/xavfsizlik/deploy bosqichlari ustuvor; (4) yarim qilingan dark mode kontrast/muammolar bilan foydadan ko'p zarar keltiradi.

**Agar kelajakda qo'shilsa (retsept):** tokenlarni `@media (prefers-color-scheme: dark)` da almashtirish (bg `#0a0a0a`, surface `#141414`, text `#f5f5f2`, border `#2a2a2a`, accent ochroq ko'k); xarita va muqova hex'larini tokenlarga o'tkazish; `<meta name="color-scheme">`; avtomatik `prefers-color-scheme` + ixtiyoriy almashtirgich (tanlov cookie/localStorage'da); ikkala rejimni brauzerda kontrast bo'yicha tekshirish.

## Manbalar

- Compass Mall (Toshkent) — https://compassmall.uz/ — tekshirildi 2026-12-18
- Magic City (Toshkent) — https://magiccity.uz/ — tekshirildi 2026-12-18
- Mall of America — https://www.mallofamerica.com/ — tekshirildi 2026-12-18
- The Dubai Mall — https://thedubaimall.com/ — tekshirildi 2026-12-18
- Chadstone — https://www.chadstone.com.au/ — tekshirildi 2026-12-18
- Westfield — https://www.westfield.com/ — tekshirildi 2026-12-18
- svg-pan-zoom — https://github.com/bumbu/svg-pan-zoom — tekshirildi 2026-12-18
- react-svg-map — https://github.com/VictorCazanave/react-svg-map — tekshirildi 2026-12-18
- Leaflet reference — https://leafletjs.com/reference.html — tekshirildi 2026-12-18
- Mapbox Style Spec: Sources — https://docs.mapbox.com/style-spec/reference/sources/ — tekshirildi 2026-12-18
- Konva React docs — https://konvajs.org/docs/react/ — tekshirildi 2026-12-18
- Next.js docs — https://nextjs.org/docs — tekshirildi 2026-12-18
- Vercel Limits — https://vercel.com/docs/limits — tekshirildi 2026-12-18
- Vercel Fair Use Guidelines — https://vercel.com/docs/limits/fair-use-guidelines — tekshirildi 2026-12-18 (last updated 2026-12-15)
- Supabase Pricing — https://supabase.com/pricing — tekshirildi 2026-12-18
- Supabase Auth — https://supabase.com/docs/guides/auth — tekshirildi 2026-12-18 (updated 2026-11-11)
- Neon Pricing — https://neon.com/pricing — tekshirildi 2026-12-18
- Turso Pricing — https://turso.tech/pricing — tekshirildi 2026-12-18
- Cloudflare Pages Limits — https://developers.cloudflare.com/pages/platform/limits/ — tekshirildi 2026-12-18 (updated 2026-11-28)
- Cloudflare Workers Limits — https://developers.cloudflare.com/workers/platform/limits/ — tekshirildi 2026-12-18 (updated 2026-12-17)
- Nielsen Norman Group — Using Color to Enhance Your Design (2021-06-06) — https://www.nngroup.com/articles/color-enhance-design/ — tekshirildi 2026-12-18
- W3C WAI — WCAG 2.2 Understanding 1.4.3 Contrast (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html — tekshirildi 2026-12-18 (updated 2026-11-16)
- WebAIM Contrast Checker — https://webaim.org/resources/contrastchecker/ — tekshirildi 2026-12-18
- Brave Search natijalari (Colortion, Hook Agency, Media.io, Elementor, Paletadecolores va h.k. snippetlari) — https://search.brave.com/search?q=minimalist+premium+website+color+palette+white+black+accent+color — tekshirildi 2026-12-18 (ikkilamchi manbalar)
- Supabase Auth — Users (Inviting users) — https://supabase.com/docs/guides/auth/users — tekshirildi 2026-12-18 (updated 2026-10-23)
- Supabase Auth Admin — inviteUserByEmail — https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail — tekshirildi 2026-12-18
- Supabase Auth — Password-based Auth — https://supabase.com/docs/guides/auth/passwords — tekshirildi 2026-12-18 (updated 2026-12-16)
- Material Design sahifalari JS talab qildi (o'qilmadi): https://m3.material.io/styles/color/roles, https://m2.material.io/design/color/the-color-system.html — 2026-12-18
- Ochilmadi (qo'lda tekshirish kerak): https://samarkanddarvoza.uz/, https://tashkentcitymall.uz/, https://tashkentcity.uz/, https://megaplanet.uz/ — 2026-12-18; https://rivieramall.uz/ — domen sotilmoqda.
- Mall of America — https://www.mallofamerica.com/ , https://www.mallofamerica.com/directory — tekshirildi 2026-12-19 (web-fetch matni)
- The Dubai Mall — https://thedubaimall.com/ — tekshirildi 2026-12-19 (web-fetch matni)
- Westfield London — https://www.westfield.com/united-kingdom/london — tekshirildi 2026-12-19 (web-fetch matni)
- Westfield (global) — https://www.westfield.com/ — tekshirildi 2026-12-19 (web-fetch matni)
- Meadowhall — https://www.meadowhall.co.uk/ — tekshirildi 2026-12-19 (web-fetch matni)
- American Dream — https://www.americandream.com/ — JS talab qildi (faqat title olindi) — 2026-12-19
- Mappedin — https://www.mappedin.com/ — tekshirildi 2026-12-19 (web-fetch matni)
- Mahalliy savdo markazlari (fetch failed, brauzerda tekshiriladi): https://tashkentcitymall.uz/ , https://samarqanddarvoza.uz/ — 2026-12-19
- SQB AI Careers (dasturchi taklifi; xalqaro uslub referansi) — https://ai.sqb.uz/en/careers?vacancy=data-scientist — tekshirildi 2026-12-21 (HTML/CSS curl bilan tahlil qilindi)
- Nielsen Norman Group — Dark Mode vs. Light Mode: Which Is Better? (Raluca Budiu, 2020-02-02) — https://www.nngroup.com/articles/dark-mode/ — tekshirildi 2026-12-21
- web.dev — prefers-color-scheme: Hello darkness, my old friend (Thomas Steiner, 2019-06-27) — https://web.dev/articles/prefers-color-scheme — tekshirildi 2026-12-21

## 7. Stage 6 taklifi — rasmlar va xarita (2026-12-24, dasturchi so'rovi; hali tasdiqlanmagan)

> Taklif: Ship (1.0.0) dan oldin vizual bosqich — **Stage 6 (0.6.0)**: do'kon/mahsulot/mall rasmlari va qavat xaritasini qayta chizish. Kod hozircha o'zgartirilmadi.

### 7.1 Rasmlar

**Hozirgi holat:** `stores.photo_url` va `promos.image_url` sxemada bor, lekin UI ishlatmaydi; `StoreCard` gradient + monogramma (`COVERS`), `products` da rasm ustuni yo'q, `next/image` ishlatilmaydi. Eski qaror (RESEARCH §6.5, 2026-12-21): rasmsiz dizayn ham yetadi — endi o'zgaradi (dasturchi taklifi).

**Saqlash variantlari:**

| Variant | Plyus | Minus |
|---|---|---|
| **Supabase Storage `media` bucket (tavsiya)** | Stackda bor, bepul 1 GB; public URL; upload'ni admin/tenant oqimida ishlatish mumkin; RLS bilan papka nazorati | Public bucket (fayl URL ochiq — kontent uchun normal); `next/image` uchun `remotePatterns` kerak |
| Repo `public/images/` | CDN, deploy bilan keladi, kod talab qilmaydi | Foydalanuvchi yuklay olmaydi — faqat seed/demo |
| Tashqi URL (hotlink) | 0 xarajat | Ishonchsiz (o'chib ketadi), CORS, ruxsat noaniq — rad etiladi |
| Cloudinary free | Transformatsiya | Yana bitta xizmat/kalit — hozircha ortiqcha |

**Tavsiya:** ikki qatlam — (1) **seed rasmlar** `public/images/...` da repo bilan (30 do'kon cover, 4–6 mall, kategoriya va namuna mahsulotlar) — darhol chiroyli ko'rinish, CDN; (2) **yuklangan rasmlar** Supabase Storage `media` bucketda (`media/stores/<store_id>/...`, `media/products/<store_id>/...`) — admin va ijarachi almashtira oladi.

**Ruxsatlar (Storage RLS):** bucket public read; INSERT/UPDATE/DELETE: admin (`is_admin()`) — istalgan `media/...`; tenant — faqat `media/stores/<o'z store_id>/...` va `media/products/<o'z store_id>/...` (`store_tenants` orqali `exists`). Bucket sozlamasi: `file_size_limit` 2 MB, `allowed_mime_types` `image/jpeg, image/png, image/webp`. Server action ham mime/hajmni qayta tekshiradi; URL whitelist — faqat o'z loyiha Storage public URL i yoki `/images/...`.

**Oqimlar:** admin — `/admin` do'kon muharriri (cover), aksiya muharriri (`image_url` bor), mahsulot rasmi (import'da ixtiyoriy `image_url` ustuni); tenant — `/kabinet` da rasm yuklaydi → `change_requests` payload'iga `photo_url`/`image_url` (zod allowlist) → moderator tasdiqlaganda asosiy jadvalga yoziladi. Yangi migration: `products.image_url text`; mavjud `photo_url`/`image_url` ishlatiladi.

**UI:** rasm bo'lsa `<img>`/`next/image` `object-cover` + dizaynga mos `saturate(.55)`/grayscale; bo'lmasa hozirgi gradient + monogramma fallback; cover alt — dekorativ (`alt=""`), hero'dan tashqari `loading="lazy"`. Lighthouse'ni buzmaslik: tayyor o'lcham (1200×800), webp/jpg, lazy.

**Rasmlar ro'yxati (Google/Unsplash qidiruvlari):** `public/images/mall/` — `hero.jpg` (savdo markazi tashqi/ichki keng kadr), `interior-1.jpg`, `exterior.jpg`, `parking.jpg`; `public/images/stores/<slug>.jpg` — 30 do'kon (kategoriya bo'yicha: kiyim do'koni interyeri, poyabzal javoni, kosmetika, sport, kafe, optika, o'yinchoq...); `public/images/products/` — 20–30 namuna (krossovka, ko'ylak, atir, soat, sumka, kofe...); ixtiyoriy `public/images/categories/<slug>.jpg` (9 ta). Litsenziya: Google rasmlari — demo uchun, noaniq litsenziya (portfolioda qayd etish); afzal — Unsplash/Pexels bepul stok (tijoratga ruxsat).

### 7.2 Xarita — yangi yondashuv

**Hozirgi:** 800×500 inline SVG, 40px grid fon, 8 ta to'rtburchak zona + nom, tanlangan — qora; svg-pan-zoom (bitta `<g>` qoidasi); `?floor`, `?store`. Kontekst yo'q: koridor, kirish/chiqish, zinapoya, lift, WC, parkovka, foto, legenda yo'q.

**Variantlar:**
- **A — Kontekst qatlami:** zonalar o'sha qoladi; ustiga statik belgilar qatlami: kirish/chiqish, zinapoya, lift, WC, parkovka, atrium, koridor chiziqlari (inline SVG ikonkalar + i18n yorliqlar); zona ichida do'kon `photo_url` thumbnailsi (clipPath) yoki monogramma; legenda; tanlangan do'kon uchun pastda/yonda mini karta.
- **B — Qavat rejasi (tavsiya):** seed'da zonalar qayta chiziladi — markaziy atrium, koridorlar, ikki tomonda do'konlar, burchaklarda zinapoya/lift, chetda parkovka va kirishlar; yangi `floor_features` jadvali (`id, floor_id, kind, label_uz, label_ru, polygon, sort_order`; `kind`: `entrance|exit|stairs|escalator|lift|wc|parking|info|atrium|corridor`) + RLS (public read, admin write) + seed 4 qavat uchun; `FloorMap` yangilanadi: features render, kategoriya ranglari (monoxrom + aksent), rasm thumbnails, hover/fokus, `?store=` da avtomatik zoom, legenda, tanlangan do'kon kartasi; svg-pan-zoom saqlanadi.
- **C — To'liq interaktiv (keyinga):** A→B marshrut, qidiruv natijalarini xaritada yoritish, parkovka joylari soni — alohida katta ish.

**Tavsiya:** **B** (A hamma elementlari + qayta chizilgan plan + `floor_features`). Yangi kutubxona kerak emas (inline SVG ikonkalar; svg-pan-zoom qoladi); testlar `lib/map.ts` uchun (features, tanlov), RLS check'ga `floor_features` (anon read, anon write blocked) qo'shiladi.

### 7.3 Bosqichlarga bo'lish (taklif)

1. **6.1 Media asosi** — `media` bucket + storage RLS, upload helper (mime/hajm), `products.image_url` migration, seed rasmlar `public/images/`, StoreCard rasm + fallback.
2. **6.2 Admin boshqaruvi** — do'kon cover, promo rasmi, mahsulot rasmi; import'da ixtiyoriy `image_url`; audit.
3. **6.3 Ijarachi oqimi** — rasm yuklash → `change_requests` (payload allowlist) → moderatsiya.
4. **6.4 Xarita redesign** — `floor_features` migration + seed + yangi `FloorMap` (belgilar, fotolar, legenda, karta paneli) + testlar.
5. **6.5 Reliz** — RLS check'lar, README/skrinshotlar, CHANGELOG 0.6.0, tag.

Keyin **Faza 5 — Ship (1.0.0)**: deploy yangi vizual bilan.

## 8. Bosh sahifa g'oyalari — mos savdo markazlari benchmarki (2026-12-26, dasturchi so'rovi; taklif)

> Dasturchi topshirig'i (2026-12-26): bosh sahifada hozir faqat qidiruv, kategoriya chiplari
> (do'kon sonisiz) va aksiyalar bor — rasm yo'q; TZ da esa «haqiqiy foto va qisqa dron video»
> talab qilingan (TZ 19/135) va «Главная: поиск, баннер, режим работы, адрес, акции» (TZ 151).
> Izlanish: **bizga o'xshash** (o'rtacha kattalikdagi shahar savdo markazi: katalog + xarita +
> aksiya; lyuks/flagship emas) 5 ta sayt + 2 ta qo'shimcha sayt web-fetch va xom HTML tekshiruvi
> bilan ko'rildi (2026-12-26). Attraksionlar parki (Magic City) va sotuvdagi/yopiq domenlar
> taqqoslashga kiritilmadi.

### 8.1 Faktlar — sayt sayt (faqat fetch qilingan matn/HTML dan, 2026-12-26)

1. **Compass Mall** (Toshkent, UZ) — https://compassmall.uz/ (rus tilida ochildi). Menyu:
   Магазины, Фудкорт, Развлечения, Кинотеатр, Игровая площадка, Услуги, korzinka, О нас,
   Аренда, Рекламодателям, **Где мы?**, **Часы работы**. Bosh sahifada: qidiruv («Search /
   Больше результатов…»), **«Карта молла»** havolasi, ish vaqti bloki (**«Часы заботы ТРЦ:
   Ежедневно с 10:00 до 22:00» + «Открыт до 22:00»** holat yorlig'i), **«Акции и События»**,
   «О нас» raqamli hisoblagichlar bilan (40 000 m² bino, 1 800 m² atrium, parkovka joylari,
   yillik tashrifchilar — fetch'da 0, JS hisoblagich), yangiliklar bloklari, **otzivlar**
   (yulduzli sharhlar), footer: manzil, email, telefon, ish vaqti. Xom HTML: `<video>` 0,
   `.mp4` 0, slider/karusel belgilari 66.
2. **Dostyk Plaza** (Almaty, KZ) — https://dostykplaza.kz/ (RU; menyuda RU/KZ/EN). H1:
   «Торгово-развлекательный центр (ТРЦ) Достык Плаза – шопинг и развлечения в Алматы». Menyu:
   **Шопинг гид**, Новости, Кинотеатр, О нас, **Показатели ТРЦ**, Smart Plaza, Контакты.
   Bosh sahifada: **har bir tashkilot uchun alohida ish vaqti** (Dostyk Plaza 10:00–22:00,
   Galmart 09:00–00:00, CINEMAX 10:00–03:00, Starbucks/La Tartine/Costa Coffee 08:00–22:00,
   Cafeteria 10:00–22:00), **«Сейчас в кино»** bloki — tenent kartochkalari **qavati bilan**
   («Pull&Bear 2 этаж», «Nike 1 этаж», «Sulpak 1 этаж»), yangiliklar sana bilan, footer
   (arenda, reklama, qoidalar, resepshn telefoni). Xom HTML: `<video>` 0, `.mp4` 0.
3. **Deniz Mall** (Baku, AZ) — https://denizmall.az/ (AZ; menyuda AZ/EN). Menyu: **Axtarış
   (qidiruv)**, Mağaza və restoran, Əyləncə, Xəbərlər, **Mall xəritəsi**, **Necə gəlim**
   (qanday borish). Bosh sahifada: hero e'loni, **do'kon va restoran kartochkalari qavat +
   kategoriya bilan** («Deichmann İkinci mərtəbə • Ayaqqabı mağazası», «Swarovski Birinci
   mərtəbə • Zinət əşyaları»), ko'ngilochar blok «Uşaqlar üçün / Böyüklər üçün» guruhlari bilan
   (Kinderland, Ontop Bowling, CinemaMastercard, Laser Tag, Sky Race Karting — qavatlari bilan),
   **yangiliklar** (parkovka kampaniyasi kabi), **«Mall Xəritəsi — DAHA ƏTRAFLI»** bloki;
   70+ brend da'vosi; footer: arenda, «Dəniz Mall haqqında», «Necə gəlim», «Əlaqə».
   Xom HTML: `<video>` 0.

4. **Tbilisi Mall** (Tbilisi, GE) — https://tbilisimall.ge/ (GE; Eng). Menyu: About, Card,
   Shopping, Entertainment, Dining, Services, News, **Guide**. Bosh sahifada: **aksiya/taklif
   karuseli** — ko'p kartochka (cashback 30%, 40–50% chegirmalar...) har birida «batafsil»
   havolasi; to'rt yo'nalish bloki (Shopping / Entertainment / Dining / Services) qisqa matn +
   CTA bilan; **do'kon qidiruvi va molldagi joylashuvini ko'rish** («Find your store»);
   yangiliklar sana bilan; mol haqida blok («Janubiy Kavkazdagi birinchi va eng katta»);
   **ish vaqti paneli** (Tbilisi Mall 10:00–22:00, Carrefour/JPS 09:30–22:00); **email
   newsletter**; footer. **Xom HTML: `<video>` ×3, `.mp4` ×11** — fetch qilingan saytlar orasida
   bosh sahifada haqiqiy video faqat shu yerda.
5. **Bishkek Park** (Bishkek, KG) — https://bishkekpark.kg/ (RU; RU/KY/EN). Header'da
   **«Сегодня до 22:00»**. Bosh sahifada: katta promo/tadbir karuseli («Подробнее» bilan),
   **3 ta yo'nalish kartochkasi keshbek bilan** («Магазины / Кафе / Синематика — Кешбэк 10%»),
   **jonli parkovka vidjeti** («840 мест всего · 245 свободно»), **do'konlar ro'yxati bosh
   sahifada** (nom + kategoriya + qavat: «Basconi · Обувь и аксессуары · Этаж М1»), **«Сегодня
   в кино» seans jadvali**, **tadbirlar lentasi** (sana + tavsif + foto-hisobot), **arenda
   bloki** (20 m² dan, «50 000+ tashrifchi kuniga»), footer (manzil, telefonlar, haftalik ish
   vaqti jadvali). Xom HTML: `<video>` 0.

**Qo'shimcha naqshlar (asosiy 5 taga kirmaydi):**
- **East Point** (Tbilisi) — https://eastpoint.ge/ — bosh sahifada **raqamli statistika bloki**:
  «250+ brend», «40+ taomlanish nuqtasi», «IMAX», «4000 bepul parkovka», «markazdan 12 daqiqa»;
  newsletter; qidiruv. `<video>` 0.
- **Marmara Park** (Istanbul) — https://www.marmarapark.com/ — qidiruv («xizmat, do'kon,
  yangilik, tadbir qidirish»), **«AÇIĞIZ / Kapalı» jonli holat vidjeti**, «Kat Planları»
  (qavat rejalari), do'konlar, gastronomiya. `<video>` 0 (faqat YouTube havolasi).

**Ochilmadi / yaroqsiz (2026-12-26 holatiga):** `tashkentcitymall.uz`, `samarqanddarvoza.uz`,
`nextmall.uz`, `megaplanet.uz`, `28mall.az`, `parkbulvar.com`, `torium.com.tr` — fetch xatosi
(brauzerda ochib ko'rish kerak); `rivieramall.uz` — domen sotuvda; `mega.kz` — JS-only (bo'sh
HTML); **Magic City** (`magiccity.uz`) — savdo markazi emas, attraksionlar parki + galereya
(taqqoslashga kiritilmadi).

### 8.2 Xulosa — bizning bosh sahifaga mos g'oyalar (fikr, fakt emas)

Hozirgi bosh sahifa: hero (badge, sarlavha, matn, qidiruv, 3 statistika) → kategoriya chiplari →
6 aksiya kartasi → xarita CTA. Rasmlar: `public/images/stores/` da 30 do'kon muqovasi bor, lekin
mall fotosi/video yo'q; ish vaqti va manzil faqat footer'da (hero'da emas).

| # | G'oya | Kimda ko'rildi | Bizda nima kerak | Baho |
|---|---|---|---|---|
| 1 | **Hero vizual + qisqa dron/ichki video** (TZ talabi) | Tbilisi Mall `<video>`; TZ 19/135 | `public/images/mall/` (poster + 1–2 foto), `public/video/hero.mp4`; `<video autoplay muted loop playsinline poster>` + `prefers-reduced-motion` da to'xtatish; poster doim yuklanadi (LCP) | Yuqori |
| 2 | **Kategoriya kartochkalari do'kon soni bilan** (hozir faqat chip) | Bishkek Park do'kon ro'yxati, Tbilisi Mall yo'nalish bloklari | `getCategories` ga do'kon soni (bitta query + JS guruhlash), karta: nom + «N ta do'kon» + strelka; ixtiyoriy muqova rasm | Yuqori |
| 3 | **«Bugun ochiq / ish vaqti» + tashrif strip** | Compass «Открыт до 22:00», Bishkek Park «Сегодня до 22:00», Marmara Park AÇIĞIZ, Dostyk per-tenant vaqtlar | `lib/hours` (10:00–22:00) + sof funksiya; strip: Manzil · Ish vaqti · Telefon · «Xaritada ko'rish» | Yuqori (tez) |
| 4 | **Bosh sahifada do'kon kartochkalari** | Bishkek Park «Все магазины», Dostyk «Сейчас в кино» | `getCatalogStores` dan 4–6 do'kon `StoreCard` bilan + «Barcha do'konlar →» | O'rta |
| 5 | **Mashhur so'rovlar chiplari** («krossovka», «atir», «kofe») | Tbilisi Mall qidiruv bloki | `KEYWORD_CATEGORIES` dan 4–6 chip → `/dokonlar?q=...` | O'rta (tez) |
| 6 | **Yangiliklar / tadbirlar («What's on»)** | Bishkek Park tadbirlar, Dostyk/Deniz yangiliklar, Tbilisi news | yangi `events` jadvali + admin CRUD + bosh sahifa lentasi — katta ish | Past (Stage 7) |
| 7 | **Yillik statistika** (maydon, parkovka, tashrif) | Compass hisoblagichlar, East Point stats | statik config (40 000 m², 400 parkovka...) — hero'dagi mavjud 3 ta raqamga qo'shish | O'rta |
| 8 | Newsletter | Tbilisi Mall, East Point | email xizmat + backend | Past (rad etiladi hozircha) |
| 9 | Jonli parkovka joylari | Bishkek Park | real sensor yo'q — soxta raqam ko'rsatmaslik | Rad etiladi |

**Tavsiya (muddat 27-dekabr, 0.6.0 ship oldida):** birinchi navbatda **1 + 3 + 2 + 5** — hero
rasm/video (TZ), tashrif/ish vaqti strip, kategoriya kartochkalari do'kon soni bilan, mashhur
so'rovlar; bular mavjud ma'lumot va stack bilan 1 kunda bajariladi; **4** undan keyin; **6**
alohida bosqich (Stage 7) sifatida dasturchi qarori bilan. Tanlov `docs/OPEN_QUESTIONS.md` #34 da.

### 8.3 Manbalar (tekshirildi 2026-12-26)

- Compass Mall — https://compassmall.uz/
- Dostyk Plaza — https://dostykplaza.kz/
- Deniz Mall — https://denizmall.az/
- Tbilisi Mall — https://tbilisimall.ge/ (HTML da `<video>` ×3, `.mp4` ×11)
- Bishkek Park — https://bishkekpark.kg/
- East Point — https://eastpoint.ge/
- Marmara Park — https://www.marmarapark.com/
- TZ talablari — `projects/mall-portal/inputs/tz/TZ_UZ_RU.md` (19, 135, 151-qatorlar)

