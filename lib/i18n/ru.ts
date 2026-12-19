import type { Dictionary } from "./uz";

/** Russian UI dictionary — same keys as uz.ts (the type enforces it). */
export const ru: Dictionary = {
  meta: {
    title: "newmall — магазины торгового центра, акции и карта",
    description:
      "30 магазинов торгового центра newmall: каталог, поиск по этажам, действующие акции, часы работы и контакты.",
  },
  nav: {
    label: "Основное меню",
    home: "Главная",
    stores: "Магазины",
  },
  footer: {
    aboutTitle: "О нас",
    about:
      "newmall — торговый центр на 4 этажа: одежда, обувь, косметика, спорт и ещё 30 магазинов в одном месте.",
    addressTitle: "Адрес",
    address: "г. Ташкент, Чиланзарский район, проспект Бунёдкор, 12",
    hoursTitle: "Часы работы",
    hours: "Ежедневно, 10:00–22:00",
    contactTitle: "Контакты",
    phone: "+998 71 200 00 00",
    telegram: "@newmall_demo",
    rights: "© 2026 newmall",
  },
  home: {
    badge: "Торговый центр · 4 этажа · {count} магазинов",
    heroTitle: "Все магазины торгового центра — в одном месте",
    heroSubtitle:
      "Найдите магазин по названию, категории или этажу и посмотрите действующие акции.",
    searchPlaceholder: "Поиск магазина или товара (например: кроссовки)",
    searchButton: "Найти",
    categoriesTitle: "Категории",
    promosTitle: "Действующие акции",
    allStores: "Все магазины",
    viewStore: "Открыть магазин",
  },
  catalog: {
    title: "Магазины",
    searchLabel: "Поиск",
    categoryLabel: "Категория",
    floorLabel: "Этаж",
    searchPlaceholder: "Название магазина или товар...",
    searchButton: "Найти",
    categoryAll: "Все категории",
    floorAll: "Все этажи",
    floorSuffix: "этаж",
    apply: "Применить",
    reset: "Сбросить",
    found: "Найдено магазинов: {count}",
    empty: "Ничего не найдено. Попробуйте другое слово или фильтр.",
  },
  store: {
    back: "Ко всем магазинам",
    productsTitle: "Товары и цены",
    noProducts: "Товары пока не добавлены.",
    inStock: "в наличии",
    outOfStock: "нет в наличии",
    hoursLabel: "Часы работы",
    phoneLabel: "Телефон",
    telegramLabel: "Telegram",
    locationLabel: "Расположение",
    floorSuffix: "этаж",
    promosTitle: "Действующие акции",
    notFoundTitle: "Магазин не найден",
    notFoundText: "Такого магазина нет или он больше не работает.",
  },
  promos: {
    empty: "Действующих акций пока нет.",
    until: "до {date}",
  },
  notFound: {
    title: "Страница не найдена",
    text: "Страница, которую вы ищете, не существует или адрес изменился.",
    home: "На главную",
  },
  common: {
    currency: "сум",
    languageLabel: "Язык",
  },
};
