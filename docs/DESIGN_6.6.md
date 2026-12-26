# 6.6 UI/UX dizayn rejasi — havolalar, kirish nuqtasi filtri, QR demo

Sana: **2026-12-26** · Holat: **bajarildi** (2026-12-26; dasturchi javoblari §9 da)
Bog'liq: `docs/STAGES.md` 6.6 · TZ §2/§3 (xarita), §8 (QR «Сиз шу ердасиз»), §12 (QR kirish/lift/eskalator yonida)

> Maqsad: 6.6 ni kod yozishdan oldin tugma darajasigacha kelishib olish — oldingi
> bosqichlarda dizaynni keyin tuzatishga ko'p vaqt ketdi. Har bir element
> hozirgi «monochrome editorial» tizimiga tayangan holda yozilgan.

---

## 0. Dizayn tili (o'zgarmaydi)

| Narsa | Qiymat |
|---|---|
| Sahifa foni / karta | `#f7f7f5` / `bg-surface` (oq) + `border-border` (`#e4e4e0`) |
| Ink / muted | `#0a0a0a` / `#5c5c5c` |
| Aksent | `#0b57d0` faqat mavjud joylarda qoladi; **6.6 da yangi ko'k yo'q** |
| Sarlavhalar | `font-display` (Inter Tight), `font-semibold`, `tracking-tight` |
| Kichik yozuvlar | `font-mono uppercase`, `text-[10px]`–`text-[11px]`, `tracking-[0.12em]`–`[0.16em]` |
| Karta | `rounded-2xl border border-border bg-surface shadow-card` (hover: `shadow-lift`) |
| Tugmalar | `pillPrimary` (h-9, ink), `pillGhost` (h-9), `pillGhostSm` (h-8), `pillLight` |
| Qavat chiplari | `MapFloorSwitch` uslubi: `h-10 rounded-full px-4 mono 11px`; aktiv `bg-ink text-white` |
| Fokus | global `:focus-visible` 2px ink outline (mavjud) |
| Motion | faqat `transition-colors 150ms`; yangi animatsiya yo'q |

O'lchamlar: mobil 360px asosiy sinov; barmoq uchun minimal balandlik 36px (kichik chiplar desktopda 32px bo'lishi mumkin).

---

## 1. Do'kon sahifasi — «Xaritada ko'rish» tugmasi

**Fayl:** `app/(public)/dokonlar/[slug]/page.tsx`
**Havola:** `/xarita?floor=<floorNumber>&store=<slug>`

**Joylashuv:** `header` ichidagi `dl` → «Joylashuvi» bloki (`<dd>`), manzil
matni («2-qavat, F2-Z04») ostida. Nega shu yer: xarita — joylashuvning davomi;
sarlavha oldida alohida katta CTA qo'shilsa, sahifa og'irlashadi.

**Ko'rinish:**
- `Link`, class: `pillGhostSm mt-2 inline-flex` (mavjud: h-8, rounded-full, border-ink/15, mono 10px).
- Ichida: 12×12 inline «pin» ikonka (`stroke="currentColor"`, oddiy SVG, tashqi kutubxonasiz) + «Xaritada ko'rish» + `→`.
- Mikrokopiya: `t.store.viewOnMap` = **«Xaritada ko'rish»** / «Посмотреть на карте».

**Holatlar:**

| Holat | Ko'rinish |
|---|---|
| default | `border-ink/15 bg-surface`, matn `text-foreground` |
| hover | `border-ink bg-ink text-white` (pillGhostSm ning mavjud hoveri) |
| focus-visible | global 2px ink ring, offset 2 |
| mobil 360 | bir xil, `h-8`, sig'adi; `dl` 1 ustun bo'lib qoladi |

**Qabul mezoni:** tugma bosilganda xarita sahifasi aynan shu do'kon qavatida ochiladi va do'kon tanlangan + yo'l chizig'i ko'rinadi (mavjud `?store=` mantiqi).

---

## 2. Katalog kartochkasi — xarita havolasi (karta ustida)

**Fayl:** `components/StoreCard.tsx`

Hozir kartochkaning yuqori o'ng burchagida qavat chipi bor: `2-QAVAT`
(`rounded-full border border-ink/10 px-2 py-0.5 mono 10px text-muted`).
Uni **bosiladigan havolaga** aylantiramiz:

- `<span>` → `<Link href={`/xarita?floor=${store.floorNumber}&store=${store.slug}`}>`
- Uslub o'sha (chip o'lchami o'zgarmaydi) + `inline-flex items-center gap-1 transition-colors hover:border-ink hover:bg-ink hover:text-white`.
- Chapida 11×11 pin ikonka (do'kon sahifasidagi bilan bir xil).
- `aria-label`: `format(t.store.mapAria, { name: store.name })` → «Xaritada ko'rish: Nur Moda».
- `title` shart emas (aria-label yetarli); pastdagi «Ko'rish →» pilli o'zgarmaydi.
- Mobilda ham siqilmaydi: chip matni o'zgarmaydi, faqat ikonka qo'shiladi (~15px).

**Nega chip, alohida tugma emas:** pastdagi qatorda allaqachon «Ko'rish →» bor;
ikkinchi pill tor kartalarda (2 ustun `sm`) ikki qatorga chiqib ketardi. Qavat
chipi xarita bilan mazmunan bog'liq — «qaysi qavatda? → xaritada ko'r».

**Qabul mezoni:** katalogda (bosh sahifa «Do'konlar» bloki, `/dokonlar`, qidiruv natijalari) har bir kartada chip bosilsa xarita to'g'ri qavat + tanlov bilan ochiladi; klaviaturada Tab bilan chiqadi, fokus halqasi ko'rinadi.

---

## 3. Xarita sahifasi — kirish nuqtasi filtri

**Fayllar:** `app/(public)/xarita/page.tsx`, yangi `components/MapAccessFilter.tsx`, `components/MapExplorer.tsx`, `components/FloorMap.tsx`, `lib/map.ts`

### 3.1 Joylashuv

Hozirgi qator: `1-QAVAT · 8 TA DO'KON`, undan keyin xarita. Yangi tartib:

```
[ 1-QAVAT · 8 TA DO'KON ]   [ KIRISH ] [ LIFT ] [ ESKALATOR ] [ ZINAPOYA ]   (sm+)
[ KIRISH ] [ LIFT ] [ ESKALATOR ] [ ZINAPOYA ]                               (360px)
```

- Bitta `flex flex-wrap items-center justify-between gap-2 pb-2` qator; chapida mavjud mono yozuv, o'ngida filtr.
- Mobil 360da chiplar ikonkasiz — bir qatorga sig'adi (LIFT 48 + ESKALATOR 78 + ZINAPOYA 72 + KIRISH 60 + 3×6 gap ≈ 276px < 328px).

### 3.2 Chiplar

- `nav aria-label={t.map.accessLabel}` → «Kirish nuqtasi» / «Точка входа».
- Chiplar — **havolalar** (`Link`), URL holatni saqlaydi (share qilinadi), JS shart emas.
- Uslub: `inline-flex h-9 items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors sm:h-8`
  - aktiv: `border-ink bg-ink text-white` + `aria-current="true"`
  - noaktiv: `border-ink/15 bg-surface text-muted hover:border-ink hover:text-foreground`
- Ikonka: mavjud `FeatureIcon` (16×16), `className="hidden size-3.5 sm:block"` (mobil 360da yashirin, joy tejaladi).
- Yozuvlar DB feature label'laridan olinadi: `Kirish`, `Lift`, `Eskalator`, `Zinapoya` — yangi i18n kerak emas.
- Faqat shu qavatda mavjud turlar ko'rinadi (`features.some(kind)`); hozir 4 qavatda ham lift/eskalator/zinapoya bor, 1-qavatda qo'shimcha «Kirish».

### 3.3 Qaysi chip standart (default)

| Qavat | Standart kirish nuqtasi |
|---|---|
| 1-qavat | **Kirish** (odam ko'chadan shu yerdan kiradi; `entrance` feature bor) |
| 2–4-qavat | **Lift** (dasturchi talabi, 2026-12-25) |

- URL'da `access` yo'q bo'lsa shu jadval qo'llanadi; `access` noto'g'ri yoki shu qavatda yo'q tur bo'lsa → standartga qaytadi.
- **ASSUMPTION A-1:** 1-qavatda standart «Lift» emas, «Kirish» — chunki hozirgi xulq ham shunday (yo'l kirishdan boshlanadi) va `Kirish` chiptasi faqat 1-qavatda bor. Dasturchi «hammasida Lift» desa, 1 qatorlik o'zgarish.

### 3.4 URL va saqlanishi

- Format: `/xarita?floor=2&store=nur-moda&access=escalator` (`access`: `entrance|lift|escalator|stairs`).
- Qavat almashtirilganda `access` saqlanadi (barcha qavatlarda shu turlar bor).
- Do'kon tanlash / «Tanlovni bekor qilish» ham `access` ni saqlaydi.
- `qr` parametri (4-bo'lim) `floor` + `access` ni o'zi belgilaydi; qo'lda `access` ham berilsa, `qr` ustun.

### 3.5 Yo'l qayerdan boshlanadi

- `lib/map.ts` ga yangi helper: `nearestFeature(features, kind, point)` — `kind` bo'yicha feature'lar orasidan `point` (do'kon poligoni markazi) ga eng yaqinining `centre` ini qaytaradi.
- `buildRoute(zonePolygon, entry)` o'zgarmaydi — `entry` endi tanlangan tur feature'i markazi bo'ladi.
- Zinapoya 2 ta (chap/o'ng) → do'konga yaqini tanlanadi; lift/eskalator/kirish bittadan.
- Tanlangan do'kon kartasidagi izoh: «Yo'l: {label} dan» — mavjud `t.map.routeFrom`, label tanlangan turdan (masalan «Yo'l: Eskalator dan»).
- Tanlov yo'q bo'lsa filtr faqat URL ni o'zgartiradi (yo'l chizilmaydi), do'kon tanlangach shu turdan chiziladi.

**Qabul mezoni:** `access=stairs` bilan istalgan do'konga yo'l eng yaqin zinapoyadan boshlanadi; filtr almashtirilsa sahifa yangilanadi, tanlov saqlanadi; orqaga (Back) qaytish holatni tiklaydi.

---

## 4. QR demo — `/qr` sahifasi va QR fayllar

### 4.1 QR ro'yxati (9 ta)

Faqat bitta feature'i bor turlar (zinapoya 2 ta bo'lgani uchun QR ga kirmaydi):

| ID | URL (lokal) | Yozuv |
|---|---|---|
| `entrance-f1` | `/xarita?qr=entrance-f1` | Kirish · 1-qavat |
| `lift-f1` … `lift-f4` | `/xarita?qr=lift-fN` | Lift · N-qavat |
| `escalator-f1` … `escalator-f4` | `/xarita?qr=escalator-fN` | Eskalator · N-qavat |

- `?qr=<id>` ⇒ `floor` = id'dagi qavat, `access` = id'dagi tur; noma'lum id e'tiborsiz (`floor`/`access` odatdagidek).
- Event: `map_open` payloadiga `qr: "<id>"` qo'shiladi (mavjud `{ floor }` yoniga) — TZ «ҳар QR учун алоҳида аналитика».
- `qr` bo'lganda xaritada «Siz shu yerdasiz» belgisi (4.4).

### 4.2 Fayllar va generator

- `scripts/gen_qr.mjs` (`npm run gen:qr`), dev-dependency `qrcode`.
- Har bir id uchun `QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M", width: 512 })` → `public/qr/<id>.svg`.
- Baza URL: `.env` dagi `SITE_URL` (bo'lmasa `http://localhost:3000`); deploydan keyin `SITE_URL=https://<live> npm run gen:qr` qayta yugurtiriladi va fayllar commit qilinadi (README'da yoziladi).
- Skript bo'lmagan `public/qr/` papkasini o'zi yaratadi.

### 4.3 `/qr` sahifasi

**Fayl:** `app/(public)/qr/page.tsx` (mavjud public layout ichida).

- Konteyner: `mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8` (xarita sahifasi bilan bir xil).
- Breadcrumb: `newmall / qr` (mono 11px, muted).
- `h1`: `t.qr.title` — **«QR — kirish nuqtalari»** (display 2xl/3xl, xarita sarlavhasi bilan bir xil).
- Hint: 14px muted (xarita `hint` uslubi): «Har bir QR kirish, lift yoki eskalator yoniga qo'yiladi: skanerlanganda xarita shu nuqtadan va tanlangan yo'l turi bilan ochiladi.»
- Bo'limlar: 4 ta qavat (`1-QAVAT` … `4-QAVAT`) — sarlavha: mono caption (`text-muted`) + 1px `border-t border-border` chizig'i.
- Grid: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`; 1-qavatda 3 karta (Kirish, Lift, Eskalator), qolganlarida 2 tadan (Lift, Eskalator).

**QR kartasi** (`rounded-2xl border border-border bg-surface p-4 shadow-card`):
1. QR kvadrat: `rounded-xl border border-ink/10 bg-white p-3` ichida `<img src="/qr/<id>.svg" alt="QR: Lift, 2-qavat" className="block size-full" width={148} height={148}>` (oldindan yasalgan SVG — `next/image` optimizatsiyasi shart emas; eslint uchun satr oldidan izoh).
2. Caption: mono 10px uppercase muted — `LIFT · 2-QAVAT`.
3. Havola: `pillGhostSm` — **«Xaritada ochish →»** → `/xarita?qr=<id>` (QR skanerlagan bilan bir xil URL, sinash uchun qulay).
4. Ikkinchi kichik havola: `text-xs text-muted underline underline-offset-4 hover:text-foreground` — «SVG yuklab olish» → `/qr/<id>.svg` (`download` atributi).

**Footer:** `components/Footer.tsx` «Aloqa» ustunidagi linklar ro'yxatiga uchinchi qator: `QR demo` → `/qr` (mavjud link uslubida). Bosh navigatsiyaga qo'shilmaydi.

### 4.4 «Siz shu yerdasiz» belgisi (QR ochilganda)

- Xarita ustki chap burchagida (zoom tugmalari o'ngda — to'qnashmaydi) `pointer-events-none absolute left-3 top-3 z-10`:
  `inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] shadow-card`
  - ichida: `size-2 rounded-full bg-ink` nuqta + **«Siz shu yerdasiz»** + `·` + feature label (masalan `LIFT`).
- Xaritada shu feature bloki atrofiga **ink halqa**: `stroke #0a0a0a`, `strokeOpacity 1`, `strokeWidth 2.5` (tanlov halqasi 3px — do'kon kartasida; ikkisi bir vaqtda ko'rinsa ham chalkashmaydi).
- Yon panel o'zgarmaydi.
- Mobil 360: pill yuqori chapda qoladi, `pointer-events-none` — xaritani bosishga xalaqit bermaydi.

---

## 5. Mikrokopiya (i18n kalitlari, uz / ru)

| Kalit | uz | ru |
|---|---|---|
| `store.viewOnMap` | Xaritada ko'rish | Посмотреть на карте |
| `store.mapAria` | Xaritada ko'rish: {name} | Посмотреть на карте: {name} |
| `map.accessLabel` | Kirish nuqtasi | Точка входа |
| `map.youAreHere` | Siz shu yerdasiz | Вы здесь |
| `qr.title` | QR — kirish nuqtalari | QR — точки входа |
| `qr.hint` | Har bir QR kirish, lift yoki eskalator yoniga qo'yiladi: skanerlanganda xarita shu nuqtadan ochiladi. | Каждый QR размещается у входа, лифта или эскалатора: при сканировании карта открывается с этой точки. |
| `qr.floor` | {floor}-qavat | {floor}-этаж |
| `qr.open` | Xaritada ochish | Открыть карту |
| `qr.download` | SVG yuklab olish | Скачать SVG |
| `qr.footer` | QR demo | QR демо |

Filtr chip yozuvlari DB `floor_features.label_*` dan (yangi kalit yo'q).

---

## 6. 360px mobil tekshiruv ro'yxati

- [ ] `/xarita` 360×800: sarlavha, qavat chiplari 2 qatorga chiqsa ham to'g'ri; **filtr ikonkasiz bir qatorda** (yoki 2 qatorga chiqsa ham gorizontal scroll yo'q); xarita `aspect-[8/5]` saqlanadi; yon panel xarita ostida.
- [ ] Tanlangan do'kon kartasi va «Qavat do'konlari» ro'yxati sig'adi; «Tanlovni bekor qilish» ko'rinadi.
- [ ] Do'kon sahifasi: «Xaritada ko'rish» tugmasi joylashuv blokida, barmoq bilan oson (h-8 = 32px — atrofi bo'sh, `mt-2`).
- [ ] Katalog kartasi: qavat-chip havolasi siqilmaydi; `Ko'rish →` bilan to'qnashmaydi.
- [ ] `/qr`: 1 ustun; QR 148px; havolalar bir-biriga yopishmaydi.
- [ ] `?qr=lift-f2` bilan: «Siz shu yerdasiz» pill sig'adi; zoom tugmalari bilan to'qnashmaydi.
- [ ] Gorizontal scroll yo'q (`document.scrollWidth ≤ innerWidth`).

---

## 7. Fayllar va komponentlar

| Fayl | O'zgarish |
|---|---|
| `components/MapAccessFilter.tsx` | **yangi** — filtr havolalari (server-safe) |
| `app/(public)/xarita/page.tsx` | `access`, `qr` paramlarini o'qish; `accessKind` va `qr` ni uzatish; filtrni joylash |
| `components/MapExplorer.tsx` | `access` prop; URL'ga `access` qo'shish; `qr` ni FloorMap ga uzatish |
| `components/FloorMap.tsx` | `entryPoint` → `nearestFeature(kind)`; `qr` bo'lsa «you are here» halqa + pill; `map_open` payload `{ floor, qr? }` |
| `lib/map.ts` | `ACCESS_KINDS`, `nearestFeature`, `parseQrId` (id → `{ floor, access }`), testlar |
| `components/StoreCard.tsx` | qavat chipi → xarita havolasi (pin ikonka + aria-label) |
| `app/(public)/dokonlar/[slug]/page.tsx` | «Xaritada ko'rish» pill tugmasi |
| `app/(public)/qr/page.tsx` | **yangi** — QR kartalari |
| `components/Footer.tsx` | «QR demo» havolasi |
| `scripts/gen_qr.mjs` | **yangi** — QR SVG generatori; `package.json` `gen:qr`, dev `qrcode` |
| `public/qr/*.svg` | 9 ta fayl (generator yozadi) |
| `lib/i18n/uz.ts`, `ru.ts` | 5-bo'limdagi kalitlar |
| `tests/map.test.ts` | `nearestFeature`, `parseQrId`, `access` fallback testlari (+5–6) |

---

## 8. Bajarish tartibi (har qadam — alohida kichik commit)

1. **Helperlar + testlar:** `ACCESS_KINDS`, `nearestFeature`, `parseQrId` (`lib/map.ts`), testlar yashil.
2. **Filtr + yo'l:** `MapAccessFilter`, `xarita/page.tsx` paramlari, `MapExplorer`/`FloorMap` — `access` bo'yicha yo'l eng yaqin feature'dan, URL saqlanadi. Vizual: 3.1–3.5.
3. **Havolalar:** do'kon sahifasi tugmasi + katalog chipi (1–2-bo'limlar).
4. **QR:** skript + `public/qr` + `/qr` sahifasi + footer havolasi + `qr` marker + `map_open` payload.
5. **Mobil 360 QA + skrinshotlar**, `docs/STAGES.md` 6.6 belgisi.

Har qadamdan keyin: `tsc`, `lint`, `test`, `build`; vizual tekshiruv `npm run dev` da.

---

## 9. Ochiq qarorlar (dasturchi tasdig'i kerak)

1. **1-qavat standarti** — «Kirish» (taklif) yoki dasturchi aytgan «hammasida Lift»? (3.3, ASSUMPTION A-1)
2. **QR to'plami** — 9 ta: `entrance-f1` + har qavatda `lift`/`escalator` (zinapoya yo'q, chunki har qavatda 2 ta). Qo'shimcha `stairs` QR kerakmi?
3. **Katalogdagi havola** — qavat-chipini bosiladigan qilish (2-bo'lim) yoki pastda alohida «Xarita» pill? (taklif: chip).
4. **`/qr` sahifasi** — footer'dagi «QR demo» havolasi bilan (taklif) yoki faqat to'g'ridan-to'g'ri URL orqali?

**Javoblar (dasturchi, 2026-12-26):** 1) 1-qavat «Kirish» orqali, lekin filtrda lift/eskalator/zinapoya ham tanlanadi (4 chip 1-qavatda ham bor); 2) 9 ta QR yetarli; 3) katalog chipi taklif bo'yicha; 4) footer havolasi taklif bo'yicha.

**Bajarilgan commitlar (2026-12-26):** `fe2db0b` (1-qadam: helperlar + testlar), `978366c` (2-qadam: filtr + yo'l), `67644eb` (3-qadam: havolalar), `1634f9c` (4-qadam: QR + marker + payload).

