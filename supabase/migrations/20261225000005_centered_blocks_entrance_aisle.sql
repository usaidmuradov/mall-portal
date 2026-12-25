-- 2026-12-25 — newmall: Stage 6.5 design fix round 4 (supersedes the block
-- positions of 20261225000004).
--
-- 1) Service blocks are centred vertically on the store row they stand next
--    to (not top-aligned): top-row blocks y 77–167 (row 58–185, centre 122),
--    bottom-row blocks y 334–424 (row 315–442, centre 379). Lift stays
--    centred on the corridor (y 205–295).
-- 2) The `info` and `exit` features are removed — they had no function and a
--    mall entrance is used both ways.
-- 3) Entrance aisle on floor 1: the gap between f1-z06 and f1-z07 is widened
--    (x 380–410) and a corridor-coloured strip joins the entrance strip to
--    the main corridor (y 290–452). buildRoute already walks x = 395.
--
-- Run in the Supabase SQL Editor AFTER 20261225000004_uniform_features.sql.

update public.floor_features
set polygon = '35,77 95,77 95,167 35,167'
where kind = 'stairs' and polygon like '35,%';

update public.floor_features
set polygon = '705,77 765,77 765,167 705,167'
where kind = 'escalator';

update public.floor_features
set polygon = '35,334 95,334 95,424 35,424'
where kind = 'wc';

update public.floor_features
set polygon = '705,334 765,334 765,424 705,424'
where kind = 'stairs' and polygon like '705,%';

delete from public.floor_features where kind in ('info', 'exit');

update public.zones
set polygon = '255,315 380,315 380,442 255,442'
where code = 'f1-z06';

update public.zones
set polygon = '410,315 535,315 535,442 410,442'
where code = 'f1-z07';

insert into public.floor_features (floor_id, kind, label_uz, label_ru, polygon, sort_order)
select f.id, 'corridor', 'Yo''lak', 'Проход', '380,290 410,290 410,452 380,452', 12
from public.floors f
where f.number = 1
  and not exists (
    select 1 from public.floor_features ff
    where ff.floor_id = f.id
      and ff.kind = 'corridor'
      and ff.polygon = '380,290 410,290 410,452 380,452'
  );
