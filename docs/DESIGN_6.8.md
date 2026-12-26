# 6.8 UI/UX dizayn rejasi — bosh sahifa

Sana: **2026-12-26** · Holat: **bajarildi** (2026-12-26; §11 javoblari — barchasi taklif bo'yicha)
Bog'liq: `docs/STAGES.md` 6.8 · `docs/RESEARCH.md` §8 (benchmark) · TZ 19/135/151 · `docs/DESIGN.md`

> Maqsad: bosh sahifani TZ ga moslashtirish — hero foto (+ topilsa qisqa dron/ichki video),
> kategoriya kartochkalari do'kon soni bilan, tashrif strip (ochiq/yopiq, ish vaqti, manzil,
> telefon, xarita), bosh sahifada 6 do'kon kartochkasi, mashhur qidiruv chiplari.
> Dasturchi qarorlari (2026-12-26): **1A** do'konlar kunlik rotatsiya bilan; **2A** statik
> chiplar; **3A** assetlarni dasturchi repo'ga tashlaydi; **4A** 6.8 = bosh sahifa, reliz = 6.9.
> Dizayn tili 6.6/6.7 dagidek «monochrome editorial».

---

## 0. Dizayn tili (o'zgarmaydi)

| Narsa | Qiymat |
|---|---|
| Sahifa foni / karta | `#f7f7f5` (background) / `bg-surface` (oq) + `border-border` (`#e4e4e0`) |
| Ink / muted | `#0a0a0a` / `#5c5c5c`; qorong'i fonda oq (`text-white`, `text-white/70`, `text-white/60`) |
| Aksent | `#0b57d0` — yangi ko'k **yo'q** (faqat mavjud joylarda) |
| Sarlavhalar | `font-display` (Inter Tight), `font-semibold`, `tracking-tight` |
| Kichik yozuvlar | `font-mono uppercase`, `text-[10px]`–`text-[11px]`, `tracking-[0.12em]`–`[0.16em]` |
| Karta | `rounded-2xl border border-border bg-surface shadow-card` (hover: `shadow-lift`) |
| Tugmalar | `pillGhost` / `pillGhostSm` (mavjud) |
| Fokus | global 2px ink ring; **qorong'i hero ichida oq** (§2.4) |
| Motion | mavjud `reveal`/hover `150ms`; yangi animatsiya yo'q; video `prefers-reduced-motion` da o'chadi |
| Rasmlar | mavjud uslub: `[filter:saturate(.55)_contrast(1.02)]` — rasm sayt ohangiga tushadi |

O'lchamlar: mobil 360px asosiy sinov; chiplar mobil `h-9` (36px), `sm` dan `h-8`.

---

## 1. Sahifa tartibi

```
1. Hero            (rasm/video + scrim + badge/h1/matn/qidiruv/mashhur chiplar/statistika)
2. Tashrif strip   (holat • ish vaqti • manzil • telefon • «Xaritada ko'rish»)
3. Kategoriyalar   (kartochkalar, do'kon soni bilan)
4. Do'konlar       (6 ta StoreCard, kunlik rotatsiya)
5. Aksiyalar       (o'zgarmaydi)
6. Xarita CTA      (o'zgarmaydi)
```

- Hero `Reveal eager` (hozirgidek); strip — `Reveal`siz, darhol ko'rinadi; qolgan bo'limlar
  hozirgidek scroll-reveal.
- Kategoriyalar va do'konlar sarlavha qatorida bir xil `pillGhost` havola: «Barcha do'konlar →»
  (`t.home.allStores`).


---

## 2. Hero

**Fayl:** yangi `components/HomeHero.tsx` (server komponent; ichida mavjud `SearchBox` — client).

### 2.1 Ikki holat

| Holat | Qachon | Ko'rinish |
|---|---|---|
| **Vizual (dark)** | `public/images/mall/hero.jpg` mavjud | to'liq kenglikdagi rasm (+ `md+` da video) ustida `bg-ink` scrim, **oq matn** |
| **Fallback (light)** | rasm yo'q | hozirgi hero o'zgarishsiz: `border-b border-border bg-surface`, ink matn |

Rasm/video bor-yo'qligi serverda `publicAssetExists("/images/mall/hero.jpg")` /
`publicAssetExists("/video/hero.mp4")` bilan aniqlanadi (`lib/public-assets.ts`; `node:fs`).
Fayl keyin tashlansa — sahifa keyingi renderida o'zi o'zgaradi, kod o'zgarmaydi.

### 2.2 Vizual qatlam (dark)

```tsx
<section className="hero-on-dark relative overflow-hidden bg-ink text-white">
  {/* 1) poster/asosiy rasm — LCP */}
  <Image src="/images/mall/hero.jpg" alt="" fill priority sizes="100vw"
         className="object-cover [filter:saturate(.55)_contrast(1.02)]" />
  {/* 2) video — faqat md+ (mobil = rasm), faqat fayl bo'lsa */}
  {hasVideo && (
    <video className="hero-video absolute inset-0 hidden size-full object-cover [filter:saturate(.55)_contrast(1.02)]"
           autoPlay muted loop playsInline preload="metadata" poster="/images/mall/hero.jpg"
           aria-hidden="true" tabIndex={-1}>
      <source src="/video/hero.mp4" type="video/mp4" />
    </video>
  )}
  {/* 3) scrim — matn kontrasti */}
  <div aria-hidden="true" className="absolute inset-0 bg-ink/60" />
  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-ink/20" />
  <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
    … kontent (§2.3) …
  </div>
</section>
```

- `prefers-reduced-motion`: `app/globals.css` ga `.hero-video { display: none }` qoidasi —
  video o'rniga orqadagi rasm (poster qatlam) qoladi. Mobil 360da video umuman render
  qilinmaydi (`hidden md:block`) — trafik va LCP tejaladi.
- Scrim: `bg-ink/60` + pastdan qorayish; oq matn kontrasti AA dan yuqori bo'lishi shart.

### 2.3 Kontent (dark holatdagi ranglar; qavsda — light fallback)

| Element | Dark (vizual) | Light (fallback) |
|---|---|---|
| Badge («Savdo markazi · 4 qavat · N ta do'kon») | `text-white/70` | `text-muted` (hozirgi) |
| `h1` | `text-white` (o'lcham o'zgarmaydi) | hozirgi |
| Kichik matn | `text-white/75` | `text-muted` (hozirgi) |
| Qidiruv formasi | o'zgarmaydi — `bg-surface` oq pill, ink matn, `focus-within:border-ink` | o'zgarmaydi |
| Mashhur chiplar | §2.5 | §2.5 |
| Statistika `dl` | `border-t border-white/15`, `dt` `text-white/60`, `dd` `text-white` | `border-border`, `dt` `text-muted`, hozirgi |

- Tartib: badge → `h1` → subtitle → qidiruv formasi → **mashhur chiplar** → statistika.
- `SearchBox` / `SearchEventTracker` markapi o'zgarmaydi.

### 2.4 Fokus (dark hero)

Global qoida `:where(a, button, [tabindex]):focus-visible { outline: 2px solid ink }` qorong'i
fonda ko'rinmaydi. `app/globals.css` ga:

```css
.hero-on-dark :where(a, button, [tabindex]):focus-visible {
  outline-color: #ffffff;
}
```

### 2.5 Mashhur qidiruv chiplari (yangi)

**Manba:** `POPULAR_QUERIES` (`lib/home.ts`, statik — 2A):
`["krossovka", "poyabzal", "kiyim", "sumka", "sport", "atir"]` — katalog qidiruvida (`search_text`)
tekshirilgan: mos ravishda 1, 3, 13, 3, 4, 1 do'kon topadi.

**Joylashuv:** qidiruv formasi ostida, bitta `flex flex-wrap items-center gap-2` qator:

- Label: `{t.home.popularLabel}` — mono 10px uppercase (`text-white/60` dark / `text-muted` light).
- Chip — `Link` → `/dokonlar?q=<word>` (`encodeURIComponent`):
  - umumiy: `inline-flex h-9 items-center rounded-full border px-3 text-[13px] transition-colors sm:h-8`
  - dark: `border-white/25 bg-white/10 text-white hover:bg-white hover:text-ink`
  - light: `border-ink/15 bg-surface text-foreground hover:border-ink hover:bg-ink hover:text-white`
- Matn — lug'atdagi so'zning o'zi (kichik harf bilan). Alohida `aria-label` shart emas.

---

## 3. Tashrif strip (yangi)

**Fayl:** yangi `components/VisitStrip.tsx` (server). **Joylashuv:** hero ostida (dark yoki
light — ikkisida ham bir xil oq lenta).

```tsx
<section aria-label={t.home.visitLabel} className="border-b border-border bg-surface">
  <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 text-sm sm:px-6">
    <span className="inline-flex items-center gap-2 font-medium">
      <span aria-hidden="true" className={open ? "size-2 rounded-full bg-ink" : "size-2 rounded-full border border-ink/50"} />
      {open ? t.home.openNow.replace("{time}", "22:00") : t.home.closedNow.replace("{time}", "10:00")}
    </span>
    <span className="text-muted">{t.footer.hours}</span>
    <span className="text-muted">{t.footer.address}</span>
    <a href={PHONE_HREF} className="font-mono text-[13px] text-foreground transition-colors hover:text-muted">{t.footer.phone}</a>
    <Link href="/xarita" className={`${pillGhostSm} sm:ml-auto`}>{t.store.viewOnMap} →</Link>
  </div>
</section>
```

- Holat nuqtasi monoxrom: ochiq — to'liq ink doira; yopiq — bo'sh doira (`border border-ink/50`).
- Matnlar: `t.home.openNow` = «Hozir ochiq · {time} gacha» / `t.home.closedNow` = «Yopiq · {time} da ochamiz» (`{time}` — `lib/hours.ts` konstantalaridan).
- `t.footer.hours` («Har kuni, 10:00–22:00»), `t.footer.address`, `t.footer.phone` — mavjud kalitlar; `PHONE_HREF` `lib/contact.ts` dan (Footer bilan bitta manba).
- «Xaritada ko'rish →» — `pillGhostSm` (DESIGN.md §3b: harakat havolasi tugmaga o'xshaydi), `sm:ml-auto` bilan o'ngga; 360px da yangi qatorga o'zi tushadi.
- Mobil 360: elementlar `flex-wrap` bilan 2–3 qatorga chiqadi (holat+vaqt / manzil / telefon+pill), gorizontal scroll yo'q.
- Vaqt mantig'i `lib/hours.ts`: Asia/Tashkent (UTC+5), `[10:00, 22:00)` oralig'i (10:00 ochiq, 22:00 yopiq). `new Date()` faqat `lib/hours.ts` ichidagi server wrapperda (`mallIsOpenNow()`) — komponent renderida emas (lesson 2026-12-22).

---

## 4. Kategoriyalar — kartochkalar (son bilan)

**Fayl:** `app/(public)/page.tsx` (hozirgi chiplar bloki almashtiriladi).

```
[ Kategoriyalar ]                                [ BARCHA DO'KONLAR → ]
┌──────────────────────┐ ┌──────────────────────┐ ┌──────────────────────┐
│ Erkaklar kiyimi     →│ │ Ayollar kiyimi      →│ │ Bolalar kiyimi      →│
│ 5 TA DO'KON          │ │ 6 TA DO'KON          │ │ 3 TA DO'KON          │
└──────────────────────┘ └──────────────────────┘ └──────────────────────┘
```

- Grid: `mt-6 grid grid-cols-2 gap-3 md:grid-cols-3` (9 kategoriya → `md+` da 3×3; 360px da 2 ustun).
- Karta — `Link` → `/dokonlar?category=<slug>`:
  `group flex h-full min-h-24 flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-ink hover:shadow-lift sm:p-5`
  - yuqori qator: nom (`font-display text-base font-semibold tracking-tight sm:text-lg`) + `→` (`text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink`, `aria-hidden`);
  - pastki qator: son (`font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted`) — `format(t.home.categoryCount, { count })`.
- Sonlar `getHomeCategories(lang)` dan (`{ id, slug, name, count }[]`, tartib `sort_order`).
- Qoida: **barcha 9 kategoriya** ko'rinadi; soni 0 bo'lsa ham «0 ta do'kon» (hozir hammasida bor).
- `Reveal as="ul"` + `reveal-list` stagger (hozirgi chips blokidagi kabi; 9 bola uchun birinchi karta kechikishsiz).

---

## 5. Do'konlar — 6 ta kartochka (kunlik rotatsiya)

**Fayl:** `app/(public)/page.tsx` + `lib/home.ts`.

- Sarlavha: `h2#home-stores` — `t.home.storesTitle` («Do'konlar» / «Магазины»), o'ngda «Barcha do'konlar →» `pillGhost`.
- Grid: `mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3`; 6 ta `StoreCard` (`t`, `eager` yo'q — bo'lim scroll-reveal, `StoreCard` o'z observeri bilan).
- Manba: mavjud `getCatalogStores(lang, { q: "", category: "", floor: "" })` (30 do'kon) → `pickDailyStores(stores, tashkentDateKey(now), 6)`.
- Tanlash qoidasi (1A): Tashkent sanasi (`YYYY-MM-DD`) bilan deterministik aralashtirish (seed = sana satri hash'i, Fisher–Yates) → kun ichida bir xil 6 ta, ertasi kuni boshqa 6 ta.
- `stores.length === 0` bo'lsa bo'lim chiqmaydi; 6 dan kam bo'lsa borini ko'rsatadi.
- `StoreCard` o'zgarmaydi (rasm/fallback, kategoriya, qavat chipi — xarita havolasi, «Ko'rish →» — hammasi tayyor).

---

## 6. Mikrokopiya (yangi i18n kalitlari, uz / ru)

| Kalit | uz | ru |
|---|---|---|
| `home.categoryCount` | {count} ta do'kon | Магазинов: {count} |
| `home.storesTitle` | Do'konlar | Магазины |
| `home.popularLabel` | Mashhur: | Популярное: |
| `home.openNow` | Hozir ochiq · {time} gacha | Открыто до {time} |
| `home.closedNow` | Yopiq · {time} da ochamiz | Закрыто · откроемся в {time} |
| `home.visitLabel` | Tashrif ma'lumoti | Информация для визита |

Qayta ishlatiladi: `home.badge`, `home.heroTitle`, `home.heroSubtitle`, `home.searchPlaceholder`,
`home.searchButton`, `home.categoriesTitle`, `home.promosTitle`, `home.allStores`, `home.allPromos`,
`home.viewStore`, `home.statsStores/Floors/Categories`, `home.mapCtaTitle/mapCtaButton`,
`footer.hours/address/phone`, `store.viewOnMap`.

---

## 7. 360px mobil tekshiruv ro'yxati

- [ ] Hero (rasm bilan): matn scrim ustida o'qiladi; badge/h1/matn sig'adi; qidiruv formasi (input + tugma) bir qatorda; chiplar 2 qatorga chiqadi; statistika 3 ustun sig'adi; gorizontal scroll yo'q.
- [ ] Hero (rasmsiz fallback): hozirgi ko'rinish buzilmagan.
- [ ] Video 360da ko'rinmaydi (faqat rasm) — `hidden md:block`.
- [ ] Strip: elementlar 2–3 qatorga wrap bo'ladi, telefon va «Xaritada ko'rish» pill sig'adi.
- [ ] Kategoriya kartalari 2 ustun; uzun nom («Kafe va oziq-ovqat») 2 qatorga chiqsa ham karta buzuilmaydi; son ko'rinadi.
- [ ] Do'kon kartalari 1 ustun (`StoreCard` mavjud ko'rinishi).
- [ ] `prefers-reduced-motion: reduce` bilan: video yo'q, rasm qoladi; reveal animatsiyalari o'chadi (mavjud qoida).

---

## 8. Fayllar

| Fayl | O'zgarish |
|---|---|
| `components/HomeHero.tsx` | **yangi** — hero (dark vizual / light fallback, rasm + video + scrim, badge/h1/matn/qidiruv/mashhur chiplar/statistika) |
| `components/VisitStrip.tsx` | **yangi** — tashrif strip (status, ish vaqti, manzil, telefon, xarita pill) |
| `app/(public)/page.tsx` | bo'limlar tartibi; kategoriya kartochkalari; do'konlar bo'limi; ma'lumot yig'ish (`getHomeCategories`, `getCatalogStores`, `pickDailyStores`, `publicAssetExists`, `mallIsOpenNow`) |
| `lib/hours.ts` | **yangi** — `MALL_OPEN_MINUTES` (600), `MALL_CLOSE_MINUTES` (1320), `tashkentMinutes(now)`, `mallIsOpenAt(now)`, `tashkentDateKey(now)`, `mallIsOpenNow()` (yagona `new Date()` shu yerda) |
| `lib/home.ts` | **yangi** — `POPULAR_QUERIES`, `pickDailyStores(stores, dateKey, count)` |
| `lib/public-assets.ts` | **yangi** — `publicAssetExists(publicPath)` (`node:fs`, `process.cwd()/public`; `..` rad etiladi) |
| `lib/contact.ts` | **yangi** — `PHONE_HREF`, `TELEGRAM_HREF` (Footer + strip uchun bitta manba; `components/Footer.tsx` shundan import qiladi) |
| `lib/queries.ts` | `getHomeCategories(lang): Promise<{ id, slug, name, count }[]>` — `categories` + `stores.category_id` (2 so'rov, JS da sanash) |
| `lib/i18n/uz.ts`, `ru.ts` | 6-bo'limdagi 6 kalit |
| `app/globals.css` | `.hero-video` (reduced-motion → `display: none`), `.hero-on-dark` (focus ring oq) |
| `tests/hours.test.ts` | **yangi** — 09:59 yopiq, 10:00 ochiq, 21:59 ochiq, 22:00 yopiq, UTC+5 siljishi, `tashkentDateKey` kun chegarasi |
| `tests/home.test.ts` | **yangi** — `pickDailyStores` (bir kunda barqaror, turli sanada boshqa tartib, takror yo'q, `count >= length`), `POPULAR_QUERIES` (6 ta, bo'sh emas, takror yo'q) |
| `tests/public-assets.test.ts` | **yangi** — mavjud fayl (`/images/stores/...` dan biri) `true`, yo'q fayl `false`, `../` `false` |
| `public/images/mall/hero.jpg` (+ `hero-mobile.jpg`), `public/video/hero.mp4` | dasturchi tashlaydi (ixtiyoriy; spetsifikatsiya — reja hisobotida) |

---

## 9. Bajarish tartibi (3 qadam — har biri alohida commit)

1. **Asos:** `lib/hours.ts`, `lib/home.ts`, `lib/public-assets.ts`, `lib/contact.ts` (+ `Footer` refactor), `getHomeCategories`, i18n kalitlari, testlar — yashil.
2. **Bosh sahifa UI:** `HomeHero`, `VisitStrip`, kategoriya kartochkalari, do'konlar bo'limi, `globals.css` qo'shimchalari, `page.tsx` tartibi — vizual §1–§5 bo'yicha (assetlar hali bo'lmasa fallback holda tekshiriladi).
3. **Assetlar + tekshiruv:** hero rasm/video joyiga qo'yilgach smoke (fayl bor/yo'q stsenariylari), tsc/lint/test/build, Lighthouse LCP tekshiruvi, DESIGN_6.8 «bajarildi», STAGES 6.8 [x], decisions/lessons/LEARNING, 360px dasturchi ko'rigi.

---

## 10. Qarorlar

- Hero — to'liq kenglikdagi foto + ink scrim + oq matn; rasm bo'lmasa hozirgi light hero (kod o'zi tanlaydi).
- Video — faqat `md+` (mobil = rasm) va faqat fayl bo'lsa; `prefers-reduced-motion` da o'chadi.
- Mashhur chiplar — statik 6 so'z, katalog qidiruviga (`/dokonlar?q=`), DB dan emas.
- Do'konlar — Tashkent sanasi bo'yicha kunlik deterministik rotatsiya (1A); yangi query yo'q (`getCatalogStores` qayta ishlatiladi).
- Holat — monoxrom (yashil nuqta yo'q); vaqt `lib/hours.ts` da, UTC+5.
- Kategoriyalar — barcha 9 ta kartochka, soni 0 bo'lsa ham; son formati «{count} ta do'kon».

---

## 11. Ochiq qarorlar (dasturchi tasdig'i)

1. **Hero uslubi** — to'liq kenglikdagi qoraytirilgan foto + oq matn (taklif) yoki split (chap matn, o'ng rasm)?
2. **Bo'limlar tartibi** — kategoriyalar → do'konlar → aksiyalar (taklif) yoki aksiyalar → do'konlar?
3. **Do'konlar bo'limi sarlavhasi** — «Do'konlar» (taklif) yoki «Tanlangan do'konlar»?
4. **Strip joyi** — hero ostida alohida lenta (taklif) yoki hero ichida statistika yonida?
5. **Kategoriya soni** — hammasi 9 ta, 0 sonli ham (taklif) yoki faqat soni > 0 bo'lganlar?

**Javoblar (dasturchi, 2026-12-26):** 1–5 — barchasi taklif bo'yicha (dark hero, tartib
kategoriyalar → do'konlar → aksiyalar, «Do'konlar» sarlavhasi, strip hero ostida, 9 kategoriya
hammasi soni bilan).

**Javobdan keyin:** 6.8 bajarildi (3 qadam) — quyida §12.

---

## 12. Bajarilishdagi texnik chetlanishlar (2026-12-26)

- Rejadagi `<Image ... priority>` o'rniga: Next 16 da `priority` **deprecated** → hero rasm
  `getImageProps` + `<picture>` orqali (desktop `hero.jpg` ≥640px, mobil `hero-mobile.jpg`) —
  `loading="eager"` + `fetchPriority="high"` (shu bilan LCP ustuvorligi saqlanadi), qo'shimcha
  ravishda art-direction (dasturchi tayyorlagan 4:5 mobil kesim ishlatiladi).
- `quality` **ko'rsatilmadi**: Next 16 `images.qualities` standarti `[75]` — boshqa `q` bilan
  `/_next/image` 400 qaytaradi.
- `HomeHero` `format()` ni serverda ishlatadi (server komponent) — `lib/i18n` client import
  qilinmadi.
- Fayllar: `components/HomeHero.tsx`, `components/VisitStrip.tsx` (reja §8 dagidek);
  `lib/contact.ts` ga `PHONE_HREF`/`TELEGRAM_HREF` chiqarildi (Footer + strip bitta manba).

---

## 13. Review tuzatishlari (2026-12-26, kechki)

Dasturchi 2 ta bog'liq kamchilik va 1 qo'shimcha taklif ko'rsatdi:

1. **Qidiruv maydoni (fokus + matn + «×»).**
   - Sabab: `HomeHero` section `text-white` rangi inputga meros bo'lgan → yozilgan matn ham,
     karet ham oq (oq pill ustida ko'rinmas); native `input[type=search]` «×» esa ko'k.
   - Yechim: hero formaga `text-foreground`; `SearchBox` endi o'z monoxrom «×» tugmasini
     chizadi (`clearLabel` prop, bosilganda maydon tozalanadi va fokus inputda qoladi), native
     `::-webkit-search-cancel-button` `globals.css` da yashirildi; fokus holati
     `focus-within:border-ink` (avval ham bor edi — CDP bilan tasdiqlandi) ustiga
     `focus-within:ring-2 focus-within:ring-white/70` bilan kuchaytirildi (qorong'i hero'da
     chegara aniq ko'rinadi).
2. **«Video ostidan birdaniga oq boshlanadi» (qo'shimcha taklif).**
   - Hero pastiga **cheklangan balandlikdagi** oq fade qo'shildi:
     `absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-b from-transparent to-surface`,
     container `pb-24 sm:pb-32` (statistika fade zonasidan tepada qoladi; sahifa oxirigacha
     emas — faqat hero chegarasida). Shunday qilib qorong'i hero oq tashrif lentasiga silliq
     o'tadi.

CDP (headless Chrome) bilan tasdiqlandi: bosilganda fokus `home-q` ga tushadi, border
`rgb(10, 10, 10)`, matn/karet `rgb(17, 17, 17)`, oq ring `box-shadow` da; yozganda monoxrom
«×» (`rgb(92, 92, 92)`) chiqadi; «×» bosilganda qiymat bo'shaydi va fokus qoladi.

**Qo'shimcha taklif bo'yicha yakuniy qaror (dasturchi, 2026-12-26):** oq pastki fade
«juda hunuk» deb baholandi — **butunlay olib tashlandi**, hero avvalgi holatiga qaytdi
(fade div yo'q, container yana `pb-14 sm:pb-20`).

**Mobil/LAN muammosi (2026-12-26):** telefonda bosh sahifa / katalog / xarita
bo'limlarining katta qismi ko'rinmasligi aniqlandi va tuzatildi. Sabab: `next.config.ts`
dagi `allowedDevOrigins` eski LAN IP (`192.168.21.146`) ni saqlardi, kompyuter IP'si esa
`192.168.220.146` ga o'zgargan. Next dev `/_next/hmr` WebSocket'ini ro'yxatda yo'q origin
uchun **403** bilan bloklaydi (`Origin: http://192.168.220.146:3000` → 403, eski IP yoki
`localhost` → 404); HMR ulanmagach React **hydrate bo'lmaydi** (`hydrated: false`) va
`Reveal` bloklari `opacity: 0` da qolaveradi. `allowedDevOrigins: ["192.168.220.146"]` ga
yangilandi — dev server avtomatik qayta ishga tushdi, LAN IP orqali mobil emulyatsiyada
`hydrated: true`, skrollda `Reveal` 20/20 ochildi. (Agar router IP'ni yana o'zgartirsa,
shu yozuvni yangilash kerak.)
