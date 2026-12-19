-- 2026-12-19 — newmall: initial schema (Stage 1, 0.1.0)
-- Run in Supabase Dashboard -> SQL Editor (option a, docs/decisions.md).
-- Tables: profiles, floors, zones, categories, stores, store_tenants, products,
-- promos, change_requests, events, audit_log. RLS policies are at the end.

create extension if not exists pg_trgm;

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles: one row per auth user; role drives RBAC.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'tenant' check (role in ('superadmin','content_manager','tenant')),
  full_name text,
  created_at timestamptz not null default now()
);

-- floors: 1..4 for the demo mall.
create table if not exists public.floors (
  id serial primary key,
  number int not null unique check (number > 0),
  name_uz text not null,
  name_ru text not null,
  created_at timestamptz not null default now()
);

-- zones: SVG polygon for one shop area on a floor (stores.zone_id points here).
create table if not exists public.zones (
  id serial primary key,
  floor_id int not null references public.floors(id) on delete cascade,
  code text not null unique,
  polygon text not null,
  label text,
  created_at timestamptz not null default now()
);

-- categories: 9 demo categories (8 specialised + boshqa).
create table if not exists public.categories (
  id serial primary key,
  slug text not null unique,
  name_uz text not null,
  name_ru text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- stores: shop cards; search_text is the lowercased latin search blob.
create table if not exists public.stores (
  id serial primary key,
  slug text not null unique,
  name_uz text not null,
  name_ru text not null,
  category_id int not null references public.categories(id),
  floor_id int not null references public.floors(id),
  zone_id int unique references public.zones(id),
  description_uz text,
  description_ru text,
  phone text,
  telegram_url text,
  hours text,
  photo_url text,
  is_active boolean not null default true,
  search_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- store_tenants: which tenant (profile) owns which store (1 tenant -> 1-3 stores).
create table if not exists public.store_tenants (
  store_id int not null references public.stores(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (store_id, user_id)
);

-- products: product list with a separate price and availability flag.
create table if not exists public.products (
  id serial primary key,
  store_id int not null references public.stores(id) on delete cascade,
  name_uz text not null,
  name_ru text not null,
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'UZS',
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- promos: active promo = is_active and starts_at <= now() <= ends_at.
create table if not exists public.promos (
  id serial primary key,
  store_id int not null references public.stores(id) on delete cascade,
  title_uz text not null,
  title_ru text not null,
  description_uz text,
  description_ru text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at >= starts_at)
);

-- change_requests: tenant edits waiting for admin moderation.
create table if not exists public.change_requests (
  id serial primary key,
  store_id int not null references public.stores(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('store_update','product_add','product_update','promo_create')),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- events: analytics (6 types, day/week/month reports).
create table if not exists public.events (
  id bigserial primary key,
  type text not null check (type in ('search','store_card_view','contact_click','promo_view','map_open','floor_switch')),
  store_id int references public.stores(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- audit_log: admin and moderation actions.
create table if not exists public.audit_log (
  id bigserial primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists zones_floor_idx on public.zones(floor_id);
create index if not exists stores_category_idx on public.stores(category_id);
create index if not exists stores_floor_idx on public.stores(floor_id);
create index if not exists stores_search_trgm on public.stores using gin (search_text gin_trgm_ops);
create index if not exists products_store_idx on public.products(store_id);
create index if not exists promos_store_idx on public.promos(store_id);
create index if not exists promos_active_idx on public.promos (is_active, starts_at, ends_at);
create index if not exists change_requests_store_idx on public.change_requests(store_id, status);
create index if not exists change_requests_by_idx on public.change_requests(submitted_by);
create index if not exists events_type_time_idx on public.events(type, created_at);
create index if not exists events_time_idx on public.events(created_at);
create index if not exists audit_log_time_idx on public.audit_log(created_at);

drop trigger if exists stores_set_updated_at on public.stores;
create trigger stores_set_updated_at before update on public.stores
  for each row execute function public.set_updated_at();
drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- Every new auth user gets a profile (tenant by default; admins are promoted by SQL).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'tenant')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS helpers (security definer to avoid recursion on profiles).
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() in ('superadmin','content_manager'), false)
$$;

create or replace function public.is_superadmin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.app_role() = 'superadmin', false)
$$;

alter table public.profiles enable row level security;
alter table public.floors enable row level security;
alter table public.zones enable row level security;
alter table public.categories enable row level security;
alter table public.stores enable row level security;
alter table public.store_tenants enable row level security;
alter table public.products enable row level security;
alter table public.promos enable row level security;
alter table public.change_requests enable row level security;
alter table public.events enable row level security;
alter table public.audit_log enable row level security;

-- profiles: own row or admins read; role management = superadmin only.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated
  using (id = auth.uid());
drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles for select to authenticated
  using (public.is_admin());
drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles for all to authenticated
  using (public.is_superadmin()) with check (public.is_superadmin());

-- Public catalogue: anon + authenticated can read.
drop policy if exists floors_public_read on public.floors;
create policy floors_public_read on public.floors for select using (true);
drop policy if exists floors_admin_all on public.floors;
create policy floors_admin_all on public.floors for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists zones_public_read on public.zones;
create policy zones_public_read on public.zones for select using (true);
drop policy if exists zones_admin_all on public.zones;
create policy zones_admin_all on public.zones for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read on public.categories for select using (true);
drop policy if exists categories_admin_all on public.categories;
create policy categories_admin_all on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists stores_public_read on public.stores;
create policy stores_public_read on public.stores for select using (is_active);
drop policy if exists stores_admin_all on public.stores;
create policy stores_admin_all on public.stores for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select using (true);
drop policy if exists products_admin_all on public.products;
create policy products_admin_all on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists promos_public_read on public.promos;
create policy promos_public_read on public.promos for select
  using (is_active and starts_at <= now() and ends_at >= now());
drop policy if exists promos_admin_all on public.promos;
create policy promos_admin_all on public.promos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- store_tenants: a tenant sees only own links; admins manage.
drop policy if exists store_tenants_select_own on public.store_tenants;
create policy store_tenants_select_own on public.store_tenants for select to authenticated
  using (user_id = auth.uid());
drop policy if exists store_tenants_admin_all on public.store_tenants;
create policy store_tenants_admin_all on public.store_tenants for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- change_requests: tenant submits/reads own requests; admins moderate.
drop policy if exists change_requests_select_own on public.change_requests;
create policy change_requests_select_own on public.change_requests for select to authenticated
  using (submitted_by = auth.uid());
drop policy if exists change_requests_insert_own on public.change_requests;
create policy change_requests_insert_own on public.change_requests for insert to authenticated
  with check (
    submitted_by = auth.uid()
    and status = 'pending'
    and exists (
      select 1 from public.store_tenants st
      where st.store_id = change_requests.store_id and st.user_id = auth.uid()
    )
  );
drop policy if exists change_requests_admin_all on public.change_requests;
create policy change_requests_admin_all on public.change_requests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- events and audit_log: admins read; writes come from the server (service key).
drop policy if exists events_admin_read on public.events;
create policy events_admin_read on public.events for select to authenticated
  using (public.is_admin());
drop policy if exists audit_log_admin_read on public.audit_log;
create policy audit_log_admin_read on public.audit_log for select to authenticated
  using (public.is_admin());
