-- 2026-12-23 — one store belongs to one tenant (Stage 4 review fix).
-- Developer review 2026-12-23: a store that already had a tenant could be
-- ticked for a second tenant and saved without an error (store_tenants had
-- only the (store_id, user_id) primary key). The users page + Server Action
-- now reject a taken store; this constraint makes the rule hold in the DB too.
-- Run in Supabase Dashboard -> SQL Editor (docs/decisions.md 2026-12-19, option a).
--
-- Before running, check for duplicates; if any rows come back, remove them first
-- (keep the oldest link per store):
--   select store_id, count(*) from public.store_tenants group by 1 having count(*) > 1;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'store_tenants_store_id_key'
  ) then
    alter table public.store_tenants
      add constraint store_tenants_store_id_key unique (store_id);
  end if;
end $$;
