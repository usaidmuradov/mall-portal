-- 2026-12-25 — newmall: Stage 6.5 design fix — service blocks of a floor get
-- ONE size (60×90) and aligned positions: stairs-left + escalator at y 58–148,
-- wc + stairs-right at y 300–390, lift centred on the corridor (y 205–295).
-- Previously every block had a different height/offset.
--
-- Run in the Supabase SQL Editor AFTER 20261225000003_atrium_gap.sql.

update public.floor_features
set polygon = '35,58 95,58 95,148 35,148'
where kind = 'stairs' and polygon like '35,%';

update public.floor_features
set polygon = '705,58 765,58 765,148 705,148'
where kind = 'escalator';

update public.floor_features
set polygon = '705,205 765,205 765,295 705,295'
where kind = 'lift';

update public.floor_features
set polygon = '705,300 765,300 765,390 705,390'
where kind = 'stairs' and polygon like '705,%';

update public.floor_features
set polygon = '35,300 95,300 95,390 35,390'
where kind = 'wc';
