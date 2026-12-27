# Portfolio: newmall

## 1. Bir jumlada

Shaharda do'konlar tarqoq: kiyim do'koni bir joyda, sport do'koni 1 km narida, poyabzal yana 500 metr uzoqda — kerakli narsani topish uchun bir necha manzilga borishga to'g'ri keladi. **newmall** bitta hududdagi savdo markazining barcha do'konlari, mahsulotlari, aksiyalari va qavat xaritasini bir joyga jamlaydi: turli mahsulotlar uchun turli joylarga borish shart emas.

## 2. Havolalar

- Jonli sayt: https://mall-portal-lake.vercel.app
- Repo: https://github.com/usaidmuradov/mall-portal
- Dizayn: skrinshotlar — https://github.com/usaidmuradov/mall-portal/tree/main/docs/screenshots · dizayn tizimi — `docs/DESIGN.md` (maketlar: `docs/DESIGN_6.6.md`, `docs/DESIGN_6.7.md`, `docs/DESIGN_6.8.md`)
- Demo video: — (talab qilinmadi, yozilmadi)

## 3. Mening rolim va jarayon

Men AI dan kam ish qildim deb o'ylamayman: har bir bosqichda qarorlar chiqardim, savollarga javob berdim, rejalarni tasdiqladim, kerak bo'lganda o'zgartirish taklifini berdim, ba'zida o'zim reja taklif qildim. Har bir qadamni saytda real tekshirib bordim — xato va kamchiliklarni AI ga yetkazib bordim, shu orqali sayt ko'ngildagidek chiqdi. Dizayn bo'yicha ham doimiy kamchiliklarni AI ga to'g'ri yetkazib bordim, chunki ba'zan AI agent sayt uslubiga mos bo'lmagan dizayndan foydalanib yuborardi.

## 4. Texnik qarorlar

| Qaror | Nima tanladim | Nega | Muqobil |
|---|---|---|---|
| Stack | Next.js (App Router) + TypeScript | TZ tavsiyasi edi; bizniki kabi loyihalarda Next.js + TypeScript odatda ko'p qo'llaniladi | SvelteKit / Astro / Remix |
| Ma'lumotlar bazasi | Supabase (Postgres + Auth + Storage + RLS) | Barcha keraklilarini Supabase'ning o'zida bajarish mumkin; bepul limit loyihaga yetarli | Neon / Turso (SQLite) — auth va fayl saqlashni alohida ulash kerak |
| Hosting | Vercel (Hobby) | AI tavsiyasi: Next.js uchun birinchi navbatdagi platforma, bepul tarifi bizga yetadi (odatda DigitalOcean'dan foydalanardim) | DigitalOcean |

Batafsil: `docs/decisions.md`

## 5. Nimani o'rgandim (eng muhim bo'lim)

Texnik mavzularni hozircha kimgadir tushuntirib bera oladigan darajada o'zlashtirganim yo'q, shuning uchun loyiha davomida o'rgangan real vaziyatlarimni yozaman:

1. **`.md` fayllar** — oldin ularni shunchaki ortiqcha ma'lumotlar to'plami yoki uzun-uzun mayda qoidalar deb tushunardim va unchalik e'tibor bermasdim. Bu loyihada har bir bosqich, har bir qaror, hatto promptlargacha `.md` fayllarda saqlangani uchun AI deyarli "o'tlab ketmadi".
2. **Kontekst muammosi** — oldin hatto 1M kontekst oynasi ham yetmasdi: katta loyihada hamma narsa avtomatlashgan holatda kontekst to'lib, tez-tez yangi suhbat ochishga to'g'ri kelardi. Bu loyihada barcha kerakli ma'lumotlar `.md` fayllarda yig'ilgani sababli butun ishni bitta suhbatning o'zida bajardim — kontekst to'lib qolish va AI kerakli ma'lumotni unutib qo'yish muammosi deyarli bo'lmadi.
3. **Yangi samarali ish sikli** — oldin hammasini AI ga topshirardim ("buni bajar..."). Bu loyihada esa shunday sikl bilan ishladim: **1 qadam → test → hammasi joyida bo'lsa keyingi qadam**; agar testda kamchilik chiqsa — uni AI ga aniq yetkazib berish va o'sha xato qayta takrorlanmasligi uchun hujjatga yozib qo'yish. Bu sikl haqiqatan samarali ekan.

## 6. AI bilan qanday ishladim

- Loyiha qanchaga tushdi: 26 soat, 26,885,832 token, $5.69 (`ai-log/COSTS.md`)
- Promptlar soni: 106, o'rtacha baho: 4.6 → 4.9 (`ai-log/PROGRESS.md`)
- Eng yaxshi promptim va nega: sayt dizaynini qayta ko'rib chiqish bo'yicha izlanish prompti. Ungacha ko'k+oq dizayndan foydalanayotgan edik va u premium muhit bermayotgan edi; izlanishdan keyin oq+qora dizaynni tanladik — The Dubai Mall kabi yirik mall lar ham shundan foydalanadi va u haqiqatan premium ko'rinish berdi.
- AI xato qilgan joy va men uni qanday topdim: AI ba'zan xato qiladi (bu hozircha tabiiy). Bir marta promptimga 3 yo'nalish bo'yicha 5, bitta yo'nalish bo'yicha 4 baho qo'yib, umumiy bahoni 4/5 qilib qo'ygan edi — baholarni doimiy kuzatganim uchun payqadim, sababini so'radim, xato ekanini tan oldi va tuzatdim. Yana bir marta bosh sahifada video ham, rasm ham, do'konlar ham yo'q edi — holbuki TZ da dron videosi bo'lishi aytilgan edi; buni payqab, bosh sahifani to'liq qayta ko'rib chiqishni so'radim va keyin katta o'zgarishlar kiritdik.

## 7. Qiyinchiliklar

Eng katta qiyinchilik — 2FA bilan sinov: bu bosqich xavfsizlik jihatidan eng mas'uliyatli jarayon, chunki bu yerda xato va kamchilikka ega kod yozish keyinchalik ma'lumotlar sizib chiqishiga, xakerlik hujumlariga sabab bo'lishi mumkin. Uni shunday hal qildim: har bir kirishni real qurilmalarda (telefon, boshqa telefon, kompyuter) sinab bordim va kamchiliklarni AI ga aniq yetkazib tuzatdim — maxfiy kalit faqat birinchi ulashda ko'rinadi; shuning uchun tekshiruvdan oldin eski faktorlarni `reset_mfa` bilan tozalash, kalit yo'qolganda yo'riqnoma va brauzer generatoriga «Ochish» havolasi qo'shildi (1.0.2).

## 8. Keyingi qadam

Keyingi loyihalarimda dizayn bo'yicha qo'shimcha bosqichlar qilmoqchiman: masalan, Figma'dan foydalanish, ranglarni to'g'ri tanlash, turli qismlarning joylashuvini to'g'ri tanlash. Shu bilim bo'shlig'ini keyingi loyihalarda to'ldirmoqchiman.

