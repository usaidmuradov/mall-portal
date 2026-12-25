-- 2026-12-25 — newmall: Stage 6.4 map data layer.
--
-- `floor_features`: non-store objects of a floor plan (entrance, exit, stairs,
-- escalator, lift, wc, parking, info, atrium, corridor) drawn on the SVG map
-- as inline icons. RLS: public read (anon + authenticated), admins manage all
-- rows; tenants have no write policy here.
--
-- Run in the Supabase SQL Editor BEFORE 20261225000002_map_layout.sql.
-- Verify with: npm run check:rls (39 checks).

create table if not exists public.floor_features (
  id serial primary key,
  floor_id int not null references public.floors(id) on delete cascade,
  kind text not null check (
    kind in (
      'entrance', 'exit', 'stairs', 'escalator', 'lift',
      'wc', 'parking', 'info', 'atrium', 'corridor'
    )
  ),
  label_uz text,
  label_ru text,
  polygon text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists floor_features_floor_idx
  on public.floor_features (floor_id);

-- Explicit grants (0002 set default privileges, this keeps the new table safe too).
grant select on public.floor_features to anon;
grant select, insert, update, delete on public.floor_features to authenticated;
grant all on public.floor_features to service_role;
grant usage, select on sequence public.floor_features_id_seq to authenticated, service_role;

alter table public.floor_features enable row level security;

drop policy if exists floor_features_public_read on public.floor_features;
create policy floor_features_public_read on public.floor_features for select
  using (true);

drop policy if exists floor_features_admin_all on public.floor_features;
create policy floor_features_admin_all on public.floor_features for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
