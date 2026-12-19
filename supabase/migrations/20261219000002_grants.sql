-- 2026-12-19 — newmall: Data API grants (RLS still filters rows).
-- On this project the tables created via SQL Editor got no default grants, so
-- the anon key received: 401 "permission denied for table categories".
-- Run this in the Supabase SQL Editor AFTER 20261219000001_init.sql (and seed).

grant usage on schema public to anon, authenticated, service_role;

-- read-only for the public API; the policies in 0001 decide which rows are visible
grant select on all tables in schema public to anon;

-- signed-in users act through the RLS policies (admin/tenant); no policy = no write
grant select, insert, update, delete on all tables in schema public to authenticated;

-- the server (never the browser) uses the service key
grant all on all tables in schema public to service_role;

grant usage, select on all sequences in schema public to authenticated, service_role;

-- keep the same grants for tables/sequences created by future migrations
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
