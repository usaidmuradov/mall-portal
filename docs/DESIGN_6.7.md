# 6.7 UI/UX dizayn rejasi — xarita qidiruvi

Sana: **2026-12-26** · Holat: **reja** (keyin shu hujjat bo'yicha bajariladi)
Bog'liq: `docs/STAGES.md` 6.7 · `docs/DESIGN_6.6.md` (filtr/havola naqshlari) · TZ §2/§3/§8 (qidiruv → xarita)

> Maqsad: xarita sahifasida do'kon **nomi**, **kategoriya** va **mahsulot/kalit so'z**
> («tufli» → poyabzal do'konlari) bo'yicha qidirish; natijani tanlash — xarita
> o'sha do'kon qavatiga o'tadi, do'kon tanlanadi va yo'l chizig'i ko'rinadi.
> Dizayn 6.6 va saytning «monochrome editorial» tili bilan bir xil.

---

## 0. Dizayn tili

- Yangi rang/animatsiya yo'q. Tokenlar 6.6 dagidek: `bg-surface`, `border-border`,
  `ink`, `muted`, `font-mono` kichik yozuvlar, `rounded-2xl` kartalar, h-10 maydonlar
  (katalog formasining mavjud uslubi).
- Sahifa tartibi: sarlavha (o'zgarmaydi) → **qidiruv qatori (yangi)** → qavat
  ma'lumoti + kirish nuqtasi filtri (6.6) → xarita + yon panel (o'zgarmaydi).

## 1. Qidiruv qatori

`<form method="get" action="/xarita" role="search">` — JS shart emas (GET so'rovi
URL parametrlariga yoziladi: `?q=&category=`).

**Konteyner:** `mb-3 grid gap-2 rounded-2xl border border-border bg-surface p-2 shadow-card sm:grid-cols-[minmax(0,1fr)_200px_auto] sm:items-center`.

| Element | Spec |
|---|---|
| Qidiruv maydoni | `input[type=search][name=q]`, `id="map-q"`, `h-10 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink`, placeholder `t.map.searchPlaceholder` («Do'kon yoki mahsulot qidirish…»), `aria-label` = placeholder, qiymat URL dan saqlanadi |
| Kategoriya | `select[name=category]` `h-10 w-full rounded-xl border border-ink/15 bg-surface px-3 text-sm outline-none transition-colors focus:border-ink`, birinchi option `value=""` — «Barcha kategoriyalar» (`t.catalog.categoryAll`), qolganlari `getCategories` dan |
| Tugma | `h-10 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-soft`, matn `t.catalog.searchButton` («Qidirish») |
| Mobil 360 | Ustma-ust: input → select → tugma (to'liq eni); sahifa gorizontal scroll olmaydi |

- Form yuborilganda `floor` yuborilmaydi: qidiruv **butun katalog** bo'yicha
  (foydalanuvchi qaysi qavatda ekanini bilmasligi mumkin). Natijada qavat
  ko'rsatiladi va tanlanganda o'sha qavatga o'tiladi.

## 2. Natijalar paneli (yon panel)

Qidiruv faol bo'lganda (`q` yoki `category` bo'sh emas) yon paneldagi **ikkinchi karta**
«Qavat do'konlari» o'rniga **«Qidiruv natijalari (N)»** ko'rsatadi. Yuqoridagi
tanlangan do'kon kartasi o'zgarmaydi.

- Sarlavha qatori: chapda mono 10px uppercase muted `Qidiruv natijalari (N)`;
  o'ngda kichik «Tozalash» havolasi (`text-xs text-muted underline underline-offset-4 hover:text-foreground`) →
  `/xarita?floor=<joriy>` (q/category tashlanadi; `access` saqlanadi).
- Natija qatori — `Link` (mavjud ro'yxat uslubi):
  `flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition-colors hover:border-ink/15 hover:bg-surface-muted`
  - chapda: kategoriya rangi nuqtasi (`size-2 rounded-full`, mavjud `accent`) + do'kon nomi (`truncate`);
  - o'ngda: `2-qavat · F2-Z04` (mono 10px muted, `shrink-0`).
  - tanlangan natija: `border-ink/30 bg-surface-muted` + `aria-current="true"`.
- Havola: `/xarita?floor=<floorNumber>&store=<slug>` + (aniq tanlangan `access` bo'lsa `&access=…`) → xarita shu qavatga o'tadi, do'kon tanlanadi, yo'l chizig'i ko'rinadi.
- Natija yo'q: `t.map.searchEmpty` matni (14px muted).
- Saralash: avval **nom** bo'yicha mos, keyin **mahsulot** bo'yicha, oxirida
  **kalit so'z→kategoriya** bo'yicha. Bitta do'kon faqat bir marta chiqadi.

## 3. Qidiruv mantiqi (`lib/map-search.ts`)

- **Nom:** `searchTokens(q)` (lotin/kirill bir xil — mavjud `normalizeSearch`)
  ning barcha tokenlari `name_uz + name_ru` ichida.
- **Mahsulot:** do'konning biror mahsuloti nomida (`name_uz`/`name_ru`) barcha
  tokenlar bor (masalan «Tufli loafer»).
- **Kalit so'z → kategoriya lug'ati** (`KEYWORD_CATEGORIES`): masalan
  `tufli/krossovka/botinka/sandal/poyabzal → poyabzal`; `atir/parfum/krem → kosmetika`;
  `sumka/soat/aksessuar → aksessuarlar`; `kofe/kafe/choy → kafe-oziq-ovqat`;
  `kiyim → ayollar/erkaklar/bolalar kiyimi`; `sport → sport`.
- **Kategoriya filtri** barcha natijalarni shu kategoriya bilan cheklaydi.
- `q` bo'sh + `category` bo'sh → `searchActive = false`, natijalar paneli ko'rinmaydi.

## 4. Mikrokopiya (uz / ru)

| Kalit | uz | ru |
|---|---|---|
| `map.searchPlaceholder` | Do'kon yoki mahsulot qidirish… | Поиск магазина или товара… |
| `map.searchResults` | Qidiruv natijalari | Результаты поиска |
| `map.searchEmpty` | Hech narsa topilmadi. Boshqa so'z yoki filtr bilan urinib ko'ring. | Ничего не найдено. Попробуйте другое слово или фильтр. |
| `map.clearSearch` | Tozalash | Сбросить |

Qayta ishlatiladi: `catalog.searchButton`, `catalog.categoryAll`, `catalog.categoryLabel`.

## 5. 360px tekshiruv

- [ ] Qidiruv formasi ustma-ust, gorizontal scroll yo'q.
- [ ] Natijalar ro'yxati yon panelda (xarita ostida) sig'adi; `2-qavat · F2-Z04` qatori siqilmaydi.
- [ ] Natijani bosganda sahifa o'sha qavatga o'tadi va do'kon tanlanadi.

## 6. Fayllar

| Fayl | O'zgarish |
|---|---|
| `lib/map-search.ts` | **yangi** — `KEYWORD_CATEGORIES`, `keywordCategories`, `matchMapStores` (pure) |
| `tests/map-search.test.ts` | **yangi** — nom (kirill/lotin), mahsulot, kalit so'z→kategoriya, filtr, tartib |
| `lib/queries.ts` | `searchMapStores(lang, q, category)` — stores + products yig'ib `matchMapStores` chaqiradi |
| `app/(public)/xarita/page.tsx` | `q`, `category` paramlari; qidiruv formasi; natijalarni `MapExplorer` ga uzatish |
| `components/MapExplorer.tsx` | «Qidiruv natijalari» paneli (natija havolalari), «Tozalash» havolasi |
| `lib/i18n/uz.ts`, `ru.ts` | 4-bo'limdagi 4 kalit |

## 7. Bajarish tartibi

1. `lib/map-search.ts` + testlar (yashil).
2. `searchMapStores` query + xarita sahifasida forma va paramlar.
3. `MapExplorer` natijalar paneli + «Tozalash».
4. Smoke (`?q=tufli`, `?q=нур`, `?category=poyabzal`, natija havolasi) + hujjatlar.

## 8. Qarorlar

- Qidiruv butun katalog bo'yicha (qavatdan qat'i nazar) — natijada qavat ko'rsatiladi.
- Yon paneldagi ro'yxat almashadi (yangi karta qo'shilmaydi) — sahifa balandligi o'zgarmaydi, xarita birinchi ekranda qoladi.
- Lug'at kodi ichida (DB emas) — kichik, testlanadigan jadval; keyinchalik admin boshqaruviga ko'chirish mumkin.

