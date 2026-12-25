-- 2026-12-25 — newmall: Stage 6.5 fix — the seeded atrium polygon reached into
-- the store rows (y 170–330 while the rows end at 185 / start at 315), so the
-- atrium looked glued to the shops. This moves it into the corridor gap
-- (y 192–308, x 308–492) without touching any store zone.
--
-- Run in the Supabase SQL Editor AFTER 20261225000002_map_layout.sql.
-- (Re-running 20261225000002 later would restore the old shape — update it
-- there too before re-running.)

update public.floor_features
set polygon = '340,192 460,192 492,216 492,284 460,308 340,308 308,284 308,216'
where kind = 'atrium';
