/**
 * Uzbek (Latin) UI dictionary — the default language.
 * Every key must exist in ru.ts; `Dictionary = typeof uz` enforces it.
 * Values with `{name}` are filled with `format()` from ./index.ts.
 */
export const uz = {
  meta: {
    title: "newmall — savdo markazi do'konlari, aksiyalari va xaritasi",
    description:
      "newmall savdo markazidagi 30 ta do'kon: katalog, qavatlar bo'yicha qidiruv, amaldagi aksiyalar, ish vaqti va aloqa.",
  },
  nav: {
    label: "Asosiy menyu",
    home: "Bosh sahifa",
    stores: "Do'konlar",
    map: "Xarita",
    promos: "Aksiyalar",
  },
  footer: {
    aboutTitle: "Biz haqimizda",
    about:
      "newmall — 4 qavatli savdo markazi. Kiyim-kechak, poyabzal, kosmetika, sport va boshqa 30 ta do'kon bir joyda.",
    addressTitle: "Manzil",
    address: "Toshkent sh., Chilonzor tumani, Bunyodkor shoh ko'chasi 12",
    hoursTitle: "Ish vaqti",
    hours: "Har kuni, 10:00–22:00",
    contactTitle: "Aloqa",
    phone: "+998 71 200 00 00",
    telegram: "@newmall_demo",
    rights: "© 2026 newmall",
  },
  home: {
    badge: "Savdo markazi · 4 qavat · {count} ta do'kon",
    heroTitle: "Savdo markazidagi barcha do'konlar — bir joyda",
    heroSubtitle:
      "Do'konni nomi, kategoriyasi yoki qavati bo'yicha toping, amaldagi aksiyalarni ko'ring.",
    searchPlaceholder: "Do'kon yoki mahsulot qidiring (masalan: krossovka)",
    searchButton: "Qidirish",
    categoriesTitle: "Kategoriyalar",
    promosTitle: "Amaldagi aksiyalar",
    allStores: "Barcha do'konlar",
    allPromos: "Barcha aksiyalar",
    viewStore: "Do'konni ko'rish",
    statsStores: "Do'konlar",
    statsFloors: "Qavatlar",
    statsCategories: "Kategoriyalar",
    mapCtaTitle: "Qavatlar xaritasida do'konni toping",
    mapCtaButton: "Xaritani ochish",
  },
  catalog: {
    title: "Do'konlar",
    searchLabel: "Qidiruv",
    categoryLabel: "Kategoriya",
    floorLabel: "Qavat",
    searchPlaceholder: "Do'kon nomi yoki mahsulot...",
    searchButton: "Qidirish",
    categoryAll: "Barcha kategoriyalar",
    floorAll: "Barcha qavatlar",
    floorSuffix: "qavat",
    apply: "Qo'llash",
    reset: "Tozalash",
    found: "{count} ta do'kon topildi",
    empty: "Hech narsa topilmadi. Boshqa so'z yoki filtr bilan urinib ko'ring.",
  },
  store: {
    back: "Barcha do'konlarga qaytish",
    productsTitle: "Mahsulotlar va narxlar",
    noProducts: "Mahsulotlar hali kiritilmagan.",
    inStock: "mavjud",
    outOfStock: "mavjud emas",
    hoursLabel: "Ish vaqti",
    phoneLabel: "Telefon",
    telegramLabel: "Telegram",
    locationLabel: "Joylashuvi",
    floorSuffix: "qavat",
    promosTitle: "Amaldagi aksiyalar",
    notFoundTitle: "Do'kon topilmadi",
    notFoundText: "Bunday do'kon mavjud emas yoki faoliyatini to'xtatgan.",
  },
  promos: {
    title: "Aksiyalar",
    subtitle: "Hozir amalda bo'lgan barcha chegirma va takliflar.",
    empty: "Hozircha amaldagi aksiyalar yo'q.",
    until: "{date} gacha",
  },
  map: {
    title: "Qavatlar xaritasi",
    hint: "Qavatni tanlang va zonani bosing — do'kon kartochkasi ochiladi.",
    floorNavLabel: "Qavat tanlash",
    floorSuffix: "qavat",
    zoomIn: "Kattalashtirish",
    zoomOut: "Kichraytirish",
    reset: "Boshlang'ich holat",
    floorInfo: "{count} ta do'kon",
    legendStore: "Do'kon zonasi",
    legendSelected: "Tanlangan do'kon",
  },
  notFound: {
    title: "Sahifa topilmadi",
    text: "Siz izlagan sahifa mavjud emas yoki manzil o'zgargan.",
    home: "Bosh sahifaga qaytish",
  },
  common: {
    currency: "so'm",
    languageLabel: "Til",
  },
};

export type Dictionary = typeof uz;
