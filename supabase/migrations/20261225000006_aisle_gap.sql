-- 2026-12-25 — newmall: Stage 6.5 design fix round 5.
--
-- 1) A 6px slab gap between the floor-1 entrance aisle (x 380–410) and the
--    two stores beside it: f1-z06 ends at x 374, f1-z07 starts at x 416, so
--    the aisle no longer sticks to the store cards.
-- 2) The aisle strip starts at y = 308 (the atrium's bottom edge) instead of
--    y = 290 — the top part used to paint over the atrium polygon.
--
-- Run in the Supabase SQL Editor AFTER 20261225000005_centered_blocks_entrance_aisle.sql.

update public.zones
set polygon = '255,315 374,315 374,442 255,442'
where code = 'f1-z06';

update public.zones
set polygon = '416,315 535,315 535,442 416,442'
where code = 'f1-z07';

update public.floor_features
set polygon = '380,308 410,308 410,452 380,452'
where kind = 'corridor'
  and polygon = '380,290 410,290 410,452 380,452';
