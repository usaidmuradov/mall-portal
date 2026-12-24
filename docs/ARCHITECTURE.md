# Arxitektura

> Faza 3 (`RESEARCH.md` asosida). Har bir muhim tanlov `decisions.md` ga yozilgan. Oxirgi yangilanish: 2026-12-19.

## 1. Umumiy ko'rinish

```mermaid
flowchart LR
  user[Xaridor / Admin / Ijarachi] --> web[Next.js App Router: ommaviy sayt, admin panel, ijarachi kabineti]
  web --> server[Next.js server: Server Actions va Route Handlers]
  server --> db[(Supabase Postgres + RLS)]
  server --> auth[Supabase Auth: JWT + TOTP 2FA]
  server --> files[Supabase Storage: rasmlar]
  web --> map[SVG qavat xaritasi + svg-pan-zoom]
  server --> log[(events, audit_log)]
```

Uch xil foydalanuvchi bitta Next.js ilovasidan foydalanadi: xaridor ommaviy sahifalarni ko'radi; admin `/admin` paneldan kontentni boshqaradi; ijarachi `/kabinet` orqali o'z do'konini yangilaydi. Yozish amallari server tomonda (Server Actions / Route Handlers) bajariladi va RLS (qator darajasidagi ruxsat) bilan himoyalanadi.

## 2. Stack

| Qatlam | Texnologiya | Qaror (decisions.md) |
|---|---|---|
| Frontend + backend | Next.js 16 (App Router, TypeScript), React 19 | 2026-12-18 stack qarori |
| Styling | Tailwind CSS 4 | 2026-12-19 tooling qarori |
| Database | Supabase Postgres (RLS bilan) | 2026-12-18 stack qarori |
| Auth | Supabase Auth (email + parol; MFA/TOTP) | 2026-12-18 auth qarori |
| Fayllar | Supabase Storage (rasmlar) | 2026-12-18 stack qarori |
| Xarita | Inline SVG + svg-pan-zoom | 2026-12-18 xarita qarori |
| Validatsiya | zod (forma va API uchun) | 2026-12-19 tooling qarori |
| Testlar | Vitest (unit testlar) | 2026-12-19 tooling qarori |
| i18n | O'z lug'atlari (`lib/i18n`), `lang` cookie; standart — o'zbek (lotin) | 2026-12-19 qaror |
| Hosting | Vercel Hobby | 2026-12-18 hosting qarori |

## 3. Ma'lumotlar modeli

Barcha jadvallar `public` sxemasida. Matn maydonlari ikki tilda `*_uz` va `*_ru` ustunlarida saqlanadi (qidiruv ikkala ustunda ham ketadi).

- **`profiles`** — `id uuid PK` (= `auth.users.id`), `role text` (`superadmin` | `content_manager` | `tenant`), `full_name text`, `created_at`. RLS: foydalanuvchi o'z profilini o'qiydi; superadmin hammasini.
- **`floors`** — `id serial PK`, `number int UNIQUE` (1–4), `name_uz`, `name_ru`.
- **`zones`** — xarita zonasi: `id serial PK`, `floor_id FK -> floors`, `code text UNIQUE` (masalan `f1-z01`), `polygon text` (SVG `<polygon points="...">` koordinatalari), `label text`. Bir zona bitta do'konga tegishli bo'lishi mumkin.
- **`categories`** — `id serial PK`, `slug text UNIQUE`, `name_uz`, `name_ru`, `sort_order int`. 9 ta: 8 ta maxsus + `boshqa`.
- **`stores`** — `id serial PK`, `slug text UNIQUE`, `name_uz`, `name_ru`, `category_id FK -> categories`, `floor_id FK -> floors`, `zone_id FK -> zones` (UNIQUE, NULL bo'lishi mumkin), `description_uz`, `description_ru`, `phone text`, `telegram_url text`, `hours text`, `photo_url text`, `is_active bool default true`, `search_text text` (kichik harfli, lotinlashtirilgan qidiruv matni), `created_at`, `updated_at`.
- **`store_tenants`** — `store_id FK -> stores`, `user_id FK -> profiles`, PK (`store_id`, `user_id`). Bir ijarachi 1–3 do'konga ega bo'lishi mumkin; bir do'konning bitta ijarachisi.
- **`products`** — `id serial PK`, `store_id FK -> stores`, `name_uz`, `name_ru`, `price numeric(12,2)`, `currency text default 'UZS'`, `is_available bool default true`, `created_at`, `updated_at`.
- **`promos`** — `id serial PK`, `store_id FK -> stores`, `title_uz`, `title_ru`, `description_uz`, `description_ru`, `starts_at timestamptz`, `ends_at timestamptz`, `image_url text`, `is_active bool default true`, `created_at`. Amaldagi aksiya sharti: `is_active AND starts_at <= now() AND ends_at >= now()`.
- **`change_requests`** — ijarachi takliflari (moderatsiya): `id serial PK`, `store_id FK`, `submitted_by FK -> profiles`, `kind text` (`store_update` | `product_add` | `product_update` | `promo_create`), `payload jsonb` (o'zgarish maydonlari), `status text` (`pending` | `approved` | `rejected`), `review_note text`, `reviewed_by FK -> profiles`, `reviewed_at timestamptz`, `created_at`. Tasdiqlanganda o'zgarish asosiy jadvalga yoziladi va `audit_log` ga tushadi.
- **`events`** — analitika: `id bigserial PK`, `type text` (`search` | `store_card_view` | `contact_click` | `promo_view` | `map_open` | `floor_switch`), `store_id int NULL`, `payload jsonb` (masalan `{"q": "krossovka", "results": 3}`), `created_at timestamptz default now()`. Indeks: (`type`, `created_at`).
- **`audit_log`** — `id bigserial PK`, `actor_id uuid NULL`, `action text` (`store.create`, `promo.update`, `change_request.approve`, ...), `entity text`, `entity_id text`, `details jsonb`, `created_at`.

**Bog'lanishlar:** `floors 1—N zones`; `categories 1—N stores`; `floors 1—N stores`; `zones 1—1 stores`; `stores 1—N products`; `stores 1—N promos`; `stores N—N profiles` (`store_tenants` orqali); `stores 1—N change_requests`; `profiles 1—N change_requests` (submitted_by / reviewed_by).

## 4. Asosiy oqimlar

### 4.1 Qidiruv va do'kon topish (xaridor)
1. Bosh sahifa yoki `/dokonlar` — qidiruv maydoni `q`.
2. Server `stores` dan `search_text ILIKE '%so'rov%'` bo'yicha qidiradi; so'rov avval `normalize()` dan o'tadi (kichik harf + kirill→lotin).
3. Natija — katalog ro'yxati; do'kon bosilsa `/dokonlar/[slug]` (kartochka).
4. `search` voqeasi `events` ga yoziladi (so'rov + natija soni).

### 4.2 Xarita (`/xarita`)
1. Qavat tanlanadi (1–4) — `floors`.
2. SVG inline chiziladi: `zones.polygon` lar `<polygon data-zone-id data-store-id>` ko'rinishida.
3. `svg-pan-zoom` — surish/kattalashtirish (+/− tugmalar).
4. `?store=slug` bo'lsa (yoki zonani bossa) — do'kon zonasi aksent rang (`#0B57D0`) bilan ajraladi, kartochkaga havola chiqadi.
5. `map_open` / `floor_switch` voqealari yoziladi.

### 4.3 Do'kon kartochkasi (`/dokonlar/[slug]`)
- Do'kon ma'lumotlari + mahsulot/narx ro'yxati (mavjudligi belgisi bilan) + amaldagi aksiyalar + "xaritada ko'rish".
- Telefon/Telegram bosilsa `contact_click`; aksiya ko'rilsa `promo_view` voqealari.

### 4.4 Kirish (auth) va rollar
- Supabase Auth: email + parol (`signInWithPassword`); sessiya cookie orqali (`@supabase/ssr`).
- `profiles.role` — `superadmin`, `content_manager`, `tenant`. Rol server tomonda tekshiriladi (`middleware` + Server Action), RLS — ikkinchi qatlam.
- Admin rollar (superadmin, kontent-menejer) uchun 2FA (TOTP) — Supabase MFA; majburiy (Stage 5.1): `/2fa` (birinchi kirishda QR orqali ulash, keyin kod so'rash), admin layout va `requireAdmin`/`requireSuperadmin` sessiya `aal2` bo'lishini talab qiladi (`lib/auth/mfa.ts`, `lib/auth/session.ts`).
- Ijarachi akkaunti — admin panelda email kiritib taklif yuboradi (`inviteUserByEmail`); ijarachi havola orqali o'z parolini o'rnatadi.

### 4.5 Ijarachi taklifi va moderatsiya
1. Ijarachi `/kabinet` da o'z do'konini tanlaydi (faqat `store_tenants` dagi do'konlar).
2. Tahrir: do'kon kartochkasi maydonlari, mahsulot/narx, aksiya → "Tasdiqqa yuborish".
3. `change_requests` ga `pending` yoziladi (`payload` — o'zgarishlar; joylashuv/qavat/zona bu yerda yo'q — ular faqat admin).
4. Admin (`/admin/moderatsiya`) — superadmin yoki kontent-menejer: tasdiqlash (o'zgarish asosiy jadvalga yoziladi) yoki rad etish (sabab `review_note`).
5. Har bir amal `audit_log` ga yoziladi.

### 4.6 Admin panel (`/admin`)
- Do'konlar (CRUD), Qavatlar va zonalar (zona egasini almashtirish, polygon tahriri), Kategoriyalar, Aksiyalar.
- Ijarachilar/foydalanuvchilar (faqat superadmin), Moderatsiya, Audit jurnali.
- Analitika: `events` dan kun/hafta/oy hisobotlari (superadmin + kontent-menejer).
- CSV import (`/admin/import`, Stage 5.3): do'konlar — `slug` bo'yicha upsert (xaritadagi `zone_id` o'zgarmaydi, `search_text` qayta quriladi); mahsulotlar — do'kon slug'i + nom bo'yicha upsert; har qator zod bilan tekshiriladi, bitta xato butun faylni to'xtatadi (hech narsa yozilmaydi); `audit_log`: `store.import` / `product.import`.

## 5. Xavfsizlik (dasturchining o'rganish maqsadi)

- **Autentifikatsiya:** Supabase Auth; parollar Supabase tomonida xeshlanadi; sessiya cookie'da (`@supabase/ssr`; kutubxona standarti bo'yicha `httpOnly: false` — brauzer klienti MFA/invite oqimida sessiyani o'qiydi; XSS yuzasi nolga yaqin, to'liq CSP keyingi qadam — `docs/SECURITY_REVIEW.md`).
- **RBAC (rolga asoslangan ruxsat):** `superadmin` — hamma narsa (foydalanuvchi/rollar faqat u); `content_manager` — kontent + moderatsiya + analitika; `tenant` — faqat o'z do'koni. Tekshiruv server tomonda; RLS — qo'shimcha himoya qatlami.
- **2FA (TOTP):** superadmin va kontent-menejer uchun majburiy (Stage 5); ijarachilarga shart emas.
- **RLS siyosatlari:** ommaviy jadvallar (`floors`, `zones`, `categories`, `stores`, `products`, `promos`) — anon foydalanuvchi faqat `SELECT` (faol do'konlar, amaldagi aksiyalar); yozish — server (service key) yoki admin rollar; `change_requests` — ijarachi faqat o'zining `pending` taklifini yaratadi va o'z do'koni takliflarini ko'radi.
- **Sirlar:** `SUPABASE_SERVICE_ROLE_KEY` faqat serverda; brauzerga faqat `NEXT_PUBLIC_SUPABASE_ANON_KEY`; `.env` gitga tushmaydi, `.env.example` bo'sh qiymatlar bilan.
- **Validatsiya:** barcha forma va API kirishlari zod bilan tekshiriladi; SQL parametrlangan Supabase so'rovlari orqali (string birlashtirish yo'q); React escaping; `dangerouslySetInnerHTML` ishlatilmaydi.
- **Rate limiting (Stage 5.2):** `/api/events` — 30/daqiqa/IP; login urinishlari — 10/10 daqiqa (IP+email); `/api/suggest` — 60/daqiqa/IP (AGENTS §7: har bir ochiq endpoint). Qoidalar `lib/rate-limit.ts` da (testlangan), hisoblagich `rate_limits` jadvalida — atomik `hit_rate_limit(key, limit, window)` SQL funksiyasi (faqat service-role; RLS policy yo'q); baza javob bermasa 60 soniyaga in-memory zaxira. 429 javoblarda `Retry-After`; login formasida `rate_limited` xabari. Supabase Auth o'z limitlariga ham tayanamiz.
- **Audit log:** admin va moderatsiya amallari `audit_log` ga yoziladi.
- **Shaxsiy ma'lumot:** xaridor ro'yxatdan o'tmaydi; faqat do'konlarning ochiq kontaktlari saqlanadi.
- **Independent review:** auth/moderatsiya kodi chiqarilishidan oldin boshqa sessiya/vosita bilan ko'rib chiqiladi (AGENTS.md §7) va natija yoziladi.
- **Tekshiruv ro'yxati:** RLS testlari (anon o'qiydi, yoza olmaydi; tenant boshqa do'konni ko'rmaydi), 2FA oqimi, rate limit, `.env` siz build ishlamasligi.

## 6. Papkalar tuzilmasi

```text
app/
  (public)/page.tsx              # bosh sahifa
  (public)/dokonlar/page.tsx     # katalog + qidiruv
  (public)/dokonlar/[slug]/page.tsx
  (public)/xarita/page.tsx
  (public)/aksiyalar/page.tsx
  (public)/login/page.tsx
  (public)/2fa/page.tsx          # admin 2FA (Supabase MFA: enrol + challenge)
  admin/layout.tsx               # rol tekshiruvi (superadmin / content_manager) + aal2
  admin/page.tsx, admin/dokonlar/, admin/qavatlar/, admin/kategoriyalar/,
  admin/aksiyalar/, admin/moderatsiya/, admin/foydalanuvchilar/, admin/analitika/, admin/import/
  kabinet/layout.tsx             # tenant tekshiruvi
  kabinet/page.tsx, kabinet/dokonlar/[id]/, kabinet/mahsulotlar/, kabinet/aksiyalar/
  api/events/route.ts
components/                      # UI komponentlari (Header, Footer, StoreCard, FloorMap...)
lib/
  supabase/ (client.ts, server.ts, admin.ts)
  i18n/ (uz.ts, ru.ts, index.ts)
  translit.ts                    # kirill -> lotin
  search.ts                      # normalize + search_text
  validation.ts                  # zod sxemalari
  auth.ts, auth/                 # rollar + login sxemasi; session (getAuthUser, aal), mfa (2FA qoidalari), actions
proxy.ts                         # Next 16 Proxy: Supabase sessiya cookie'sini yangilaydi (rol tekshiruvi emas)
supabase/
  migrations/*.sql               # sxema + RLS siyosatlari
  seed.sql                       # 4 qavat, 30 do'kon, 9 kategoriya, aksiyalar
tests/                           # Vitest: translit, search, promo muddati, ruxsatlar
docs/                            # PRD, ARCHITECTURE, STAGES, RESEARCH, decisions, ...
```
