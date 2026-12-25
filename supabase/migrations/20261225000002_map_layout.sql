-- 2026-12-25 — newmall: Stage 6.4 map layout (data only).
--
-- 1) Redraws the 30 zone polygons: a realistic floor plan — store rows top and
--    bottom, a full-width corridor (y 210–290), a central atrium, service bands
--    on the left (stairs, wc) and right (escalator, lift, stairs). Zone codes
--    and the store links (stores.zone_id) are NOT touched.
-- 2) Seeds `floor_features` for 4 floors: corridor, atrium, stairs ×2,
--    escalator, lift, wc on every floor; floor 1 additionally entrance, exit,
--    parking and info. Re-running replaces the feature rows (idempotent).
--
-- Run AFTER 20261225000001_floor_features.sql. The visual rendering of these
-- features ships in Stage 6.5 (until then the map shows only the new zones).

update public.zones z
set polygon = v.polygon
from (values
  -- 1-qavat
  ('f1-z01', '110,58 245,58 245,185 110,185'),
  ('f1-z02', '255,58 390,58 390,185 255,185'),
  ('f1-z03', '400,58 535,58 535,185 400,185'),
  ('f1-z04', '545,58 680,58 680,185 545,185'),
  ('f1-z05', '110,315 245,315 245,442 110,442'),
  ('f1-z06', '255,315 390,315 390,442 255,442'),
  ('f1-z07', '400,315 535,315 535,442 400,442'),
  ('f1-z08', '545,315 680,315 680,442 545,442'),
  -- 2-qavat
  ('f2-z01', '110,58 245,58 245,185 110,185'),
  ('f2-z02', '255,58 390,58 390,185 255,185'),
  ('f2-z03', '400,58 535,58 535,185 400,185'),
  ('f2-z04', '545,58 680,58 680,185 545,185'),
  ('f2-z05', '110,315 245,315 245,442 110,442'),
  ('f2-z06', '255,315 390,315 390,442 255,442'),
  ('f2-z07', '400,315 535,315 535,442 400,442'),
  ('f2-z08', '545,315 680,315 680,442 545,442'),
  -- 3-qavat (7 do'kon: pastki qatorda 3 ta)
  ('f3-z01', '110,58 245,58 245,185 110,185'),
  ('f3-z02', '255,58 390,58 390,185 255,185'),
  ('f3-z03', '400,58 535,58 535,185 400,185'),
  ('f3-z04', '545,58 680,58 680,185 545,185'),
  ('f3-z05', '110,315 245,315 245,442 110,442'),
  ('f3-z06', '255,315 390,315 390,442 255,442'),
  ('f3-z07', '400,315 535,315 535,442 400,442'),
  -- 4-qavat (7 do'kon)
  ('f4-z01', '110,58 245,58 245,185 110,185'),
  ('f4-z02', '255,58 390,58 390,185 255,185'),
  ('f4-z03', '400,58 535,58 535,185 400,185'),
  ('f4-z04', '545,58 680,58 680,185 545,185'),
  ('f4-z05', '110,315 245,315 245,442 110,442'),
  ('f4-z06', '255,315 390,315 390,442 255,442'),
  ('f4-z07', '400,315 535,315 535,442 400,442')
) as v(code, polygon)
where z.code = v.code;

delete from public.floor_features;

insert into public.floor_features (floor_id, kind, label_uz, label_ru, polygon, sort_order)
select f.id, v.kind, v.label_uz, v.label_ru, v.polygon, v.sort_order
from public.floors f
cross join (values
  ('corridor', 'Koridor', 'Коридор', '35,210 765,210 765,290 35,290', 1),
  ('atrium', 'Atrium', 'Атриум', '330,170 470,170 500,200 500,300 470,330 330,330 300,300 300,200', 2),
  ('stairs', 'Zinapoya', 'Лестница', '35,58 95,58 95,150 35,150', 3),
  ('escalator', 'Eskalator', 'Эскалатор', '705,90 765,90 765,200 705,200', 4),
  ('lift', 'Lift', 'Лифт', '705,215 765,215 765,285 705,285', 5),
  ('stairs', 'Zinapoya', 'Лестница', '705,300 765,300 765,420 705,420', 6),
  ('wc', 'WC', 'WC', '35,300 95,300 95,390 35,390', 7)
) as v(kind, label_uz, label_ru, polygon, sort_order)
where f.number in (1, 2, 3, 4);

insert into public.floor_features (floor_id, kind, label_uz, label_ru, polygon, sort_order)
select f.id, v.kind, v.label_uz, v.label_ru, v.polygon, v.sort_order
from public.floors f
join (values
  ('entrance', 'Kirish', 'Вход', '350,452 450,452 450,478 350,478', 8),
  ('exit', 'Chiqish', 'Выход', '350,22 450,22 450,48 350,48', 9),
  ('parking', 'Parkovka', 'Парковка', '110,452 330,452 330,478 110,478', 10),
  ('info', 'Info', 'Инфо', '520,225 560,225 560,275 520,275', 11)
) as v(kind, label_uz, label_ru, polygon, sort_order) on f.number = 1;
