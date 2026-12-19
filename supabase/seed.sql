-- 2026-12-19 — newmall: demo seed data (Stage 1, 0.1.0)
-- Run in Supabase Dashboard -> SQL Editor AFTER 20261219000001_init.sql.
-- Re-runnable: fixed slugs/codes use "on conflict do nothing" / "not exists".

begin;

-- 9 categories: 8 specialised + boshqa
insert into public.categories (slug, name_uz, name_ru, sort_order) values
  ('erkaklar-kiyimi', 'Erkaklar kiyimi', 'Мужская одежда', 1),
  ('ayollar-kiyimi', 'Ayollar kiyimi', 'Женская одежда', 2),
  ('bolalar-kiyimi', 'Bolalar kiyimi', 'Детская одежда', 3),
  ('poyabzal', 'Poyabzal', 'Обувь', 4),
  ('kosmetika', 'Kosmetika va parfyumeriya', 'Косметика и парфюмерия', 5),
  ('aksessuarlar', 'Aksessuarlar', 'Аксессуары', 6),
  ('sport', 'Sport', 'Спорт', 7),
  ('kafe-oziq-ovqat', 'Kafe va oziq-ovqat', 'Кафе и продукты', 8),
  ('boshqa', 'Boshqa', 'Другое', 9)
on conflict (slug) do nothing;

-- 4 floors
insert into public.floors (number, name_uz, name_ru) values
  (1, '1-qavat', '1 этаж'),
  (2, '2-qavat', '2 этаж'),
  (3, '3-qavat', '3 этаж'),
  (4, '4-qavat', '4 этаж')
on conflict (number) do nothing;

-- 30 zones: SVG polygon points on an 800x500 canvas (top row y=40..170, bottom row y=330..460)
insert into public.zones (floor_id, code, polygon, label)
select f.id, v.code, v.polygon, null
from (values
  (1, 'f1-z01', '40,40 210,40 210,170 40,170'),
  (1, 'f1-z02', '220,40 390,40 390,170 220,170'),
  (1, 'f1-z03', '400,40 570,40 570,170 400,170'),
  (1, 'f1-z04', '580,40 750,40 750,170 580,170'),
  (1, 'f1-z05', '40,330 210,330 210,460 40,460'),
  (1, 'f1-z06', '220,330 390,330 390,460 220,460'),
  (1, 'f1-z07', '400,330 570,330 570,460 400,460'),
  (1, 'f1-z08', '580,330 750,330 750,460 580,460'),
  (2, 'f2-z01', '40,40 210,40 210,170 40,170'),
  (2, 'f2-z02', '220,40 390,40 390,170 220,170'),
  (2, 'f2-z03', '400,40 570,40 570,170 400,170'),
  (2, 'f2-z04', '580,40 750,40 750,170 580,170'),
  (2, 'f2-z05', '40,330 210,330 210,460 40,460'),
  (2, 'f2-z06', '220,330 390,330 390,460 220,460'),
  (2, 'f2-z07', '400,330 570,330 570,460 400,460'),
  (2, 'f2-z08', '580,330 750,330 750,460 580,460'),
  (3, 'f3-z01', '40,40 210,40 210,170 40,170'),
  (3, 'f3-z02', '220,40 390,40 390,170 220,170'),
  (3, 'f3-z03', '400,40 570,40 570,170 400,170'),
  (3, 'f3-z04', '580,40 750,40 750,170 580,170'),
  (3, 'f3-z05', '40,330 210,330 210,460 40,460'),
  (3, 'f3-z06', '220,330 390,330 390,460 220,460'),
  (3, 'f3-z07', '400,330 570,330 570,460 400,460'),
  (4, 'f4-z01', '40,40 210,40 210,170 40,170'),
  (4, 'f4-z02', '220,40 390,40 390,170 220,170'),
  (4, 'f4-z03', '400,40 570,40 570,170 400,170'),
  (4, 'f4-z04', '580,40 750,40 750,170 580,170'),
  (4, 'f4-z05', '40,330 210,330 210,460 40,460'),
  (4, 'f4-z06', '220,330 390,330 390,460 220,460'),
  (4, 'f4-z07', '400,330 570,330 570,460 400,460')
) as v(floor_number, code, polygon)
join public.floors f on f.number = v.floor_number
on conflict (code) do nothing;

-- 30 demo stores (invented Uzbek names), one per zone.
insert into public.stores (slug, name_uz, name_ru, category_id, floor_id, zone_id,
                           description_uz, description_ru, phone, telegram_url, hours, search_text)
select v.slug, v.name_uz, v.name_ru, c.id, f.id, z.id,
       v.description_uz, v.description_ru, v.phone, v.telegram_url, v.hours,
       lower(v.name_uz || ' ' || v.description_uz)
from (values
  ('nur-moda', 'Nur Moda', 'Нур Мода', 'ayollar-kiyimi', 1, 'f1-z01', 'Zamonaviy ayollar kiyimlari va mavsumiy kolleksiyalar.', 'Современная женская одежда и сезонные коллекции.', '+998 71 200 00 01', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('bek-fashion', 'Bek Fashion', 'Бек Фэшн', 'erkaklar-kiyimi', 1, 'f1-z02', 'Klassik va kundalik erkaklar kiyimlari.', 'Классическая и повседневная мужская одежда.', '+998 71 200 00 02', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('shirin-kosmetik', 'Shirin Kosmetik', 'Ширин Косметик', 'kosmetika', 1, 'f1-z03', 'Makiyaj, parfyumeriya va teri parvarishi vositalari.', 'Макияж, парфюмерия и уход за кожей.', '+998 71 200 00 03', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('oyoq-kiyim', 'Oyoq Kiyim', 'Ойок Кийим', 'poyabzal', 1, 'f1-z04', 'Erkaklar, ayollar va bolalar uchun poyabzal.', 'Обувь для мужчин, женщин и детей.', '+998 71 200 00 04', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('yulduz-aksessuar', 'Yulduz Aksessuar', 'Юлдуз Аксессуар', 'aksessuarlar', 1, 'f1-z05', 'Sumkalar, kamarlar va zargarlik buyumlari.', 'Сумки, ремни и украшения.', '+998 71 200 00 05', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('kichkintoy', 'Kichkintoy', 'Кичкинтой', 'bolalar-kiyimi', 1, 'f1-z06', 'Bolalar kiyimlari va oyoq kiyimlari.', 'Детская одежда и обувь.', '+998 71 200 00 06', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('choyxona-kafe', 'Choyxona Kafe', 'Чайхона Кафе', 'kafe-oziq-ovqat', 1, 'f1-z07', 'Milliy taomlar, choy va shirinliklar.', 'Национальные блюда, чай и сладости.', '+998 71 200 00 07', 'https://t.me/newmall_demo', '09:00-23:00'),
  ('sport-faol', 'Sport Faol', 'Спорт Фаол', 'sport', 1, 'f1-z08', 'Sport kiyimlari va inventarlar.', 'Спортивная одежда и инвентарь.', '+998 71 200 00 08', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('zilola-libos', 'Zilola Libos', 'Зилола Либос', 'ayollar-kiyimi', 2, 'f2-z01', 'Bayram va kundalik liboslar.', 'Праздничные и повседневные платья.', '+998 71 200 00 09', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('sardor-style', 'Sardor Style', 'Сардор Стайл', 'erkaklar-kiyimi', 2, 'f2-z02', 'Kostyumlar, rubashkalar va aksessuarlar.', 'Костюмы, рубашки и аксессуары.', '+998 71 200 00 10', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('gulnora-beauty', 'Gulnora Beauty', 'Гулнора Бьюти', 'kosmetika', 2, 'f2-z03', 'Kosmetika va parvarish vositalari.', 'Косметика и средства ухода.', '+998 71 200 00 11', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('poyabzal-olami', 'Poyabzal Olami', 'Пойабзал Олами', 'poyabzal', 2, 'f2-z04', 'Mavsumiy poyabzal kolleksiyalari.', 'Сезонные коллекции обуви.', '+998 71 200 00 12', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('durdona-sumka', 'Durdona Sumka', 'Дурдона Сумка', 'aksessuarlar', 2, 'f2-z05', 'Charm sumkalar va aksessuarlar.', 'Кожаные сумки и аксессуары.', '+998 71 200 00 13', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('bola-land', 'Bola Land', 'Бола Лэнд', 'bolalar-kiyimi', 2, 'f2-z06', 'Bolalar uchun kiyim va oyinchoqlar.', 'Детская одежда и игрушки.', '+998 71 200 00 14', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('kofe-shirinlik', 'Kofe va Shirinlik', 'Кофе и Сладости', 'kafe-oziq-ovqat', 2, 'f2-z07', 'Kofe, desert va yengil taomlar.', 'Кофе, десерты и легкие блюда.', '+998 71 200 00 15', 'https://t.me/newmall_demo', '09:00-23:00'),
  ('fit-zone', 'Fit Zone', 'Фит Зон', 'sport', 2, 'f2-z08', 'Fitnes kiyimlari va jihozlari.', 'Фитнес-одежда и оборудование.', '+998 71 200 00 16', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('malika-boutique', 'Malika Boutique', 'Малика Бутик', 'ayollar-kiyimi', 3, 'f3-z01', 'Dizaynerlik ayollar kiyimlari.', 'Дизайнерская женская одежда.', '+998 71 200 00 17', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('jasur-menswear', 'Jasur Menswear', 'Жасур Мэнсвер', 'erkaklar-kiyimi', 3, 'f3-z02', 'Erkaklar uchun zamonaviy kiyimlar.', 'Современная мужская одежда.', '+998 71 200 00 18', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('parfum-dunyosi', 'Parfum Dunyosi', 'Парфюм Дуняси', 'kosmetika', 3, 'f3-z03', 'Atirlar va parfyumeriya.', 'Духи и парфюмерия.', '+998 71 200 00 19', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('krossovka-markazi', 'Krossovka Markazi', 'Кроссовка Маркази', 'poyabzal', 3, 'f3-z04', 'Sport va kundalik krossovkalar.', 'Спортивные и повседневные кроссовки.', '+998 71 200 00 20', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('oltin-zargar', 'Oltin Zargar', 'Олтин Заргар', 'aksessuarlar', 3, 'f3-z05', 'Oltin va kumush zargarlik buyumlari.', 'Золотые и серебряные украшения.', '+998 71 200 00 21', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('bolajonlar', 'Bolajonlar', 'Болажонлар', 'bolalar-kiyimi', 3, 'f3-z06', 'Bolalar kiyimlari va aksessuarlari.', 'Детская одежда и аксессуары.', '+998 71 200 00 22', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('tez-ovqat', 'Tez Ovqat', 'Тез Овкат', 'kafe-oziq-ovqat', 3, 'f3-z07', 'Fast-food va ichimliklar.', 'Фастфуд и напитки.', '+998 71 200 00 23', 'https://t.me/newmall_demo', '10:00-23:00'),
  ('sanam-moda', 'Sanam Moda', 'Санам Мода', 'ayollar-kiyimi', 4, 'f4-z01', 'Ayollar kiyimlari va aksessuarlari.', 'Женская одежда и аксессуары.', '+998 71 200 00 24', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('amir-kiyim', 'Amir Kiyim', 'Амир Кийим', 'erkaklar-kiyimi', 4, 'f4-z02', 'Erkaklar kostyumlari va kiyimlari.', 'Мужские костюмы и одежда.', '+998 71 200 00 25', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('tabiat-kosmetika', 'Tabiat Kosmetika', 'Табиат Косметика', 'kosmetika', 4, 'f4-z03', 'Tabiiy kosmetika vositalari.', 'Натуральная косметика.', '+998 71 200 00 26', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('yugur-poyabzal', 'Yugur Poyabzal', 'Югур Пойабзал', 'poyabzal', 4, 'f4-z04', 'Yugurish va sport poyabzali.', 'Беговая и спортивная обувь.', '+998 71 200 00 27', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('xazina-aksessuar', 'Xazina Aksessuar', 'Хазина Аксессуар', 'aksessuarlar', 4, 'f4-z05', 'Soatlar, sumkalar va boshqa aksessuarlar.', 'Часы, сумки и другие аксессуары.', '+998 71 200 00 28', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('faol-hayot', 'Faol Hayot', 'Фаол Хаёт', 'sport', 4, 'f4-z06', 'Sport kiyimlari va anjomlari.', 'Спортивная одежда и снаряжение.', '+998 71 200 00 29', 'https://t.me/newmall_demo', '10:00-22:00'),
  ('optika-plyus', 'Optika Plyus', 'Оптика Плюс', 'boshqa', 4, 'f4-z07', 'Kozoynaklar va optika tovarlari.', 'Очки и оптические товары.', '+998 71 200 00 30', 'https://t.me/newmall_demo', '10:00-22:00')
) as v(slug, name_uz, name_ru, category_slug, floor_number, zone_code,
       description_uz, description_ru, phone, telegram_url, hours)
join public.categories c on c.slug = v.category_slug
join public.floors f on f.number = v.floor_number
join public.zones z on z.code = v.zone_code
on conflict (slug) do nothing;

-- 16 demo products (price in UZS; one unavailable to show the badge)
insert into public.products (store_id, name_uz, name_ru, price, is_available)
select s.id, v.name_uz, v.name_ru, v.price, v.is_available
from (values
  ('nur-moda', 'Yozgi kiyim', 'Летнее платье', 450000, true),
  ('nur-moda', 'Ipak sharf', 'Шелковый шарф', 320000, true),
  ('bek-fashion', 'Klassik kostyum', 'Классический костюм', 1850000, true),
  ('bek-fashion', 'Paxta futbolka', 'Хлопковая футболка', 180000, true),
  ('shirin-kosmetik', 'Pomada', 'Помада', 95000, true),
  ('shirin-kosmetik', 'Atir 50 ml', 'Духи 50 мл', 420000, true),
  ('oyoq-kiyim', 'Krossovka', 'Кроссовки', 650000, true),
  ('oyoq-kiyim', 'Klassik tufli', 'Классические туфли', 890000, false),
  ('durdona-sumka', 'Charm sumka', 'Кожаная сумка', 750000, true),
  ('bola-land', 'Bolalar kurtkasi', 'Детская куртка', 380000, true),
  ('choyxona-kafe', 'Osh (porsiya)', 'Плов (порция)', 35000, true),
  ('choyxona-kafe', 'Kok choy', 'Зеленый чай', 12000, true),
  ('fit-zone', 'Sport top', 'Спортивный мяч', 250000, true),
  ('fit-zone', 'Yoga mati', 'Коврик для йоги', 180000, true),
  ('parfum-dunyosi', 'Parfyum 100 ml', 'Парфюм 100 мл', 950000, true),
  ('krossovka-markazi', 'Yugurish krossovkasi', 'Беговые кроссовки', 720000, true)
) as v(store_slug, name_uz, name_ru, price, is_available)
join public.stores s on s.slug = v.store_slug
where not exists (
  select 1 from public.products p where p.store_id = s.id and p.name_uz = v.name_uz
);

-- 8 demo promos: 6 active, 1 expired (the app must hide it), 1 inactive
insert into public.promos (store_id, title_uz, title_ru, description_uz, description_ru, starts_at, ends_at, is_active)
select s.id, v.title_uz, v.title_ru, v.description_uz, v.description_ru, v.starts_at, v.ends_at, v.is_active
from (values
  ('nur-moda', 'Qishki chegirmalar -20%', 'Зимние скидки -20%', 'Ayollar kiyimlariga 20% chegirma.', 'Скидка 20% на женскую одежду.', now() - interval '1 day', now() + interval '14 days', true),
  ('bek-fashion', 'Kostyumlarga -15%', 'Костюмы -15%', 'Erkaklar kostyumlariga 15% chegirma.', 'Скидка 15% на мужские костюмы.', now(), now() + interval '10 days', true),
  ('oyoq-kiyim', 'Kuzgi aksiya -30%', 'Осенняя акция -30%', 'Muddati otgan aksiya (sinov uchun).', 'Просроченная акция (для теста).', now() - interval '30 days', now() - interval '1 day', true),
  ('krossovka-markazi', 'Krossovkalarga -25%', 'Кроссовки -25%', 'Sport krossovkalariga 25% chegirma.', 'Скидка 25% на спортивные кроссовки.', now() - interval '2 days', now() + interval '7 days', true),
  ('choyxona-kafe', 'Biznes-lanch 49 000', 'Бизнес-ланч 49 000', 'Ish kunlari tushlik menyusi.', 'Обеденное меню по будням.', now(), now() + interval '30 days', true),
  ('fit-zone', 'Sport tovarlariga -10%', 'Спорттовары -10%', 'Fitnes jihozlariga 10% chegirma.', 'Скидка 10% на фитнес-оборудование.', now(), now() + interval '20 days', true),
  ('shirin-kosmetik', 'Atirlarga -10%', 'Духи -10%', 'Ayollar atirlariga 10% chegirma.', 'Скидка 10% на женские духи.', now(), now() + interval '5 days', true),
  ('parfum-dunyosi', 'Eski toplam', 'Старая коллекция', 'Faol bolmagan aksiya (sinov uchun).', 'Неактивная акция (для теста).', now() - interval '10 days', now() + interval '10 days', false)
) as v(store_slug, title_uz, title_ru, description_uz, description_ru, starts_at, ends_at, is_active)
join public.stores s on s.slug = v.store_slug
where not exists (
  select 1 from public.promos pr where pr.store_id = s.id and pr.title_uz = v.title_uz
);

commit;