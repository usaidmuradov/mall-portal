-- 2026-12-23 — Rate limiting store + atomic hit function (Stage 5.2).
-- Fixed-window limiter: one row per bucket key; hit_rate_limit() resets the
-- window when it has expired and returns whether this hit is allowed.
-- Called only by the app's service-role client (lib/rate-limit/store.ts):
-- RLS is enabled with no policies and anon/authenticated have no grants, so
-- nobody else can read the counters or call the function.
-- Run in Supabase Dashboard -> SQL Editor (docs/decisions.md 2026-12-19, option a).

create table if not exists public.rate_limits (
  key text primary key,
  hits int not null default 0,
  window_start timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

create or replace function public.hit_rate_limit(
  p_key text,
  p_limit int,
  p_window_seconds int
) returns table (allowed boolean, remaining int, retry_after int)
language plpgsql
security definer
set search_path = public
as $$
declare
  now_ts timestamptz := now();
  row public.rate_limits%rowtype;
  reset_at timestamptz;
begin
  if p_limit < 1 or p_window_seconds < 1 then
    raise exception 'invalid rate limit parameters';
  end if;

  insert into public.rate_limits as rl (key, hits, window_start, updated_at)
  values (p_key, 1, now_ts, now_ts)
  on conflict (key) do update set
    hits = case
      when rl.window_start <= now_ts - make_interval(secs => p_window_seconds) then 1
      else rl.hits + 1
    end,
    window_start = case
      when rl.window_start <= now_ts - make_interval(secs => p_window_seconds) then now_ts
      else rl.window_start
    end,
    updated_at = now_ts
  returning * into row;

  reset_at := row.window_start + make_interval(secs => p_window_seconds);
  allowed := row.hits <= p_limit;
  remaining := greatest(p_limit - row.hits, 0);
  retry_after := greatest(ceil(extract(epoch from (reset_at - now_ts)))::int, 0);
  return next;

  -- opportunistic cleanup: old windows are meaningless, keep the table small
  delete from public.rate_limits where updated_at < now_ts - interval '1 day';
end;
$$;

revoke all on function public.hit_rate_limit(text, int, int) from public;
revoke all on function public.hit_rate_limit(text, int, int) from anon, authenticated;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;
