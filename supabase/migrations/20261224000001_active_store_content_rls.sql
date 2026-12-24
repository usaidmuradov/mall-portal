-- 2026-12-24 — newmall: public products/promos must belong to an active store
-- (Stage 5.5 independent security review).
--
-- Before: products_public_read was `using (true)` and promos_public_read only
-- checked the promo window, so an inactive store's products and active promos
-- stayed readable through a direct Data API query (the UI never showed them
-- because stores_public_read hides the store itself). Now both policies also
-- require the parent store to be active, matching stores_public_read.
--
-- Run in the Supabase SQL Editor. Verify with: npm run check:rls (32 checks).

drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products for select
  using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id and s.is_active
    )
  );

drop policy if exists promos_public_read on public.promos;
create policy promos_public_read on public.promos for select
  using (
    is_active
    and starts_at <= now()
    and ends_at >= now()
    and exists (
      select 1 from public.stores s
      where s.id = promos.store_id and s.is_active
    )
  );
