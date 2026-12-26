-- 2026-12-26 — newmall: Stage 6.8 addendum — fill the two open slots on floors 3–4.
--
-- Floors 1–2 have 8 store zones; floors 3–4 have 7, so the 8th slot
-- (f*-z08, 545,315 680,315 680,442 545,442) stayed bare slab since 6.4.
-- Fill it with two mall amenities drawn by the floor_features system:
--   floor 3 → playground ("O'yin maydoni")
--   floor 4 → lounge     ("Dam olish zonasi")
-- Store counts stay 30; the floor labels keep saying "7 ta do'kon" (accurate).
--
-- Apply with: node scripts/db_exec.mjs supabase/migrations/20261226000001_amenity_features.sql
-- Verify with: npm run check:rls (39 checks), npm test (tests/map.test.ts).

alter table public.floor_features drop constraint if exists floor_features_kind_check;

alter table public.floor_features add constraint floor_features_kind_check check (
  kind in (
    'entrance', 'exit', 'stairs', 'escalator', 'lift',
    'wc', 'parking', 'info', 'atrium', 'corridor',
    'playground', 'lounge'
  )
);

insert into public.floor_features (floor_id, kind, label_uz, label_ru, polygon, sort_order)
select f.id, v.kind, v.label_uz, v.label_ru, v.polygon, v.sort_order
from public.floors f
join (values
  (3, 'playground', 'O''yin maydoni', 'Детская площадка', '545,315 680,315 680,442 545,442', 8),
  (4, 'lounge',     'Dam olish zonasi', 'Зона отдыха',    '545,315 680,315 680,442 545,442', 8)
) as v(floor_number, kind, label_uz, label_ru, polygon, sort_order)
  on f.number = v.floor_number
where not exists (
  select 1 from public.floor_features ff
  where ff.floor_id = f.id and ff.kind = v.kind
);
