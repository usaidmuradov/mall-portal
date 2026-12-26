# 6.7 UI/UX dizayn rejasi — xarita qidiruvi

Sana: **2026-12-26** · Holat: **bajarildi** (2026-12-26; review tuzatishlari — §9)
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
URL parametrlariga yoziladi: `?q=&category=`); JS bilan natijalar **yozayotganda
jonli** yangilanadi (§9).

**Konteyner:** `mb-3 grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end sm:p-5`
— katalog formasi bilan bir xil tartib (label'lar yuqorida, `h-11` maydonlar).

| Element | Spec |
|---|---|
| Qidiruv maydoni | yuqorida label `t.catalog.searchLabel` (`block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted`); `input[type=search][name=q]`, `id="map-q"`, `mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink`, placeholder `t.map.searchPlaceholder`, qiymat jonli (controlled) |
| Kategoriya | **`FilterSelect`** (katalogdagi bilan bir xil monoxrom listbox — `docs/DESIGN.md §1`; native `<select>` yo'q), `id="map-category"`, boshqariladigan `onChange` rejimida; label `t.catalog.categoryLabel`, birinchi band «Barcha kategoriyalar» (`t.catalog.categoryAll`), qolganlari `getCategories` dan; qiymat yashirin `input[name=category]` orqali yuboriladi |
| Tugma | `h-11 rounded-xl bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft`, matn `t.catalog.searchButton` («Qidirish») |
| Yashirin maydonlar | `floor`, `store`, `access`, `qr` (mavjud bo'lsa) — qidiruv yuborilganda xarita holati o'zgarmaydi |
| Mobil 360 | Ustma-ust: qidiruv → kategoriya → tugma (to'liq eni); sahifa gorizontal scroll olmaydi |

- Qidiruv **butun katalog** bo'yicha (foydalanuvchi qaysi qavatda ekanini
  bilmasligi mumkin). Natijada qavat ko'rsatiladi va tanlanganda o'sha qavatga
  o'tiladi.

## 2. Natijalar paneli (yon panel)

Qidiruv faol bo'lganda (`q` yoki `category` bo'sh emas) yon paneldagi **ikkinchi karta**
«Qavat do'konlari» o'rniga **«Qidiruv natijalari (N)»** ko'rsatadi. Yuqoridagi
tanlangan do'kon kartasi o'zgarmaydi.

- Sarlavha qatori: chapda mono 10px uppercase muted `Qidiruv natijalari (N)`;
  o'ngda kichik «Tozalash» tugmasi (`text-xs text-muted underline underline-offset-4 hover:text-foreground`) —
  jonli holatni tozalaydi, URL da `q`/`category` bo'lsa ularni olib tashlaydi (§9).
- Natija qatori — `Link` (mavjud ro'yxat uslubi):
  `flex w-full items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition-colors hover:border-ink/15 hover:bg-surface-muted`
  - chapda: kategoriya rangi nuqtasi (`size-2 rounded-full`, mavjud `accent`) + do'kon nomi (`truncate`);
  - o'ngda: `2-qavat · F2-Z04` (mono 10px muted, `shrink-0`).
  - tanlangan natija: `border-ink/30 bg-surface-muted` + `aria-current="true"`.
- Havola: `/xarita?floor=<floorNumber>&store=<slug>` + (faol qidiruv bo'lsa `&q=…&category=…`) + (aniq tanlangan `access` bo'lsa `&access=…`) → xarita shu qavatga o'tadi, do'kon tanlanadi, yo'l chizig'i ko'rinadi, qidiruv natijalari paneli saqlanadi.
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
| `lib/map-search.ts` | **yangi** — `KEYWORD_CATEGORIES`, `keywordCategories`, `matchMapStores`, `MapSearchIndex` (pure) |
| `tests/map-search.test.ts` | **yangi** — nom (kirill/lotin), mahsulot, kalit so'z→kategoriya, filtr, tartib |
| `lib/queries.ts` | `getMapSearchIndex(lang)` — faol do'konlar + mahsulot nomlari (jonli qidiruv indeksi; §9) |
| `app/(public)/xarita/page.tsx` | `q`, `category` paramlari; indeks; qavat qatori `MapExplorer` ga `children` sifatida |
| `components/MapExplorer.tsx` | qidiruv formasi (FilterSelect), jonli «Qidiruv natijalari» paneli, «Tozalash» tugmasi |
| `components/FilterSelect.tsx` | boshqariladigan `onChange` rejimi (xarita filtri uchun; katalog rejimi o'zgarmaydi) |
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

## 9. Review tuzatishlari (2026-12-26)

Dasturchi ko'rigi 2 kamchilikni ko'rsatdi:

1. **Kategoriya native `<select>` edi** — ko'k OS popup va sayt dizayniga mos
   emas (`docs/DESIGN.md §1` ni buzgan). Yechim: qidiruv formasi katalog formasi
   uslubida (label'lar yuqorida, `h-11` maydonlar), kategoriya — `FilterSelect`
   (yangi boshqariladigan `onChange` rejimi; katalog sahifasi avvalgidek
   `param`+`filters` rejimida ishlaydi).
2. **Natijalar faqat Enter/Qidirish bilan chiqardi.** Yechim — **yozayotganda
   jonli natijalar**:
   - sahifa `getMapSearchIndex(lang)` bilan bir marta barcha faol do'konlar +
     mahsulot nomlarini oladi (`MapSearchIndex`, 30 do'kon / ~120 mahsulot);
   - `MapExplorer` (endi qidiruv formasi + natijalar paneli bitta komponentda)
     har o'zgarishda `matchMapStores` ni brauzerda hisoblaydi (`useMemo`) — har
     harf uchun server so'rovi yo'q, yangi API route yo'q;
   - forma GET bo'lib qoladi: Enter/Qidirish URL ni yangilaydi (JS'siz ham
     ishlaydi, havola ulashiladi); yashirin `floor/store/access/qr` maydonlari
     xarita holatini saqlaydi;
   - jonli holat `initialQuery|initialCategory` kaliti bilan URL props'iga
     bog'langan — navigatsiya (natija havolasi, «Tozalash», Back) props'ni
     qaytaradi (tanlov holatidagi `navKey` naqshining o'zi);
   - natija havolasi va xarita tanlovi (`select`/`clear`) URL da
     `&q=&category=` ni saqlaydi — do'kon tanlanganda qidiruv saqlanadi va
     sahifa yangilanganda ham chiqadi;
   - «Tozalash» — tugma: jonli holatni tozalaydi, URL da `q`/`category` bo'lsa
     `router.replace` bilan olib tashlaydi.

Narx: `/xarita` HTML ~55 KB → ~65 KB (indeks RSC payload'da) — 30 do'konli
demo uchun maqbul. Katalog kattalashsa (`docs/decisions.md` 2026-12-26) server
qidiruviga o'tiladi.

