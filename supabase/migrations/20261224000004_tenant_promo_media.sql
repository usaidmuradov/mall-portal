-- 2026-12-24 — newmall: Stage 6.3 tenant image flow.
-- Tenants may now also upload promo images into promos/<own store_id>/ (they
-- already could write stores/<id>/ and products/<id>/). The change request
-- still travels through moderation before a promo row stores the URL.
--
-- Run in the Supabase SQL Editor. Verify with: npm run check:rls (35 checks).

drop policy if exists "media tenant write own store" on storage.objects;
create policy "media tenant write own store" on storage.objects for all to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('stores', 'products', 'promos')
    and exists (
      select 1 from public.store_tenants st
      where st.user_id = auth.uid()
        and st.store_id::text = (storage.foldername(name))[2]
    )
  )
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('stores', 'products', 'promos')
    and exists (
      select 1 from public.store_tenants st
      where st.user_id = auth.uid()
        and st.store_id::text = (storage.foldername(name))[2]
    )
  );
