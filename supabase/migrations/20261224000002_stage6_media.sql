-- 2026-12-24 — newmall: Stage 6.1 media base.
--
-- 1) products.image_url (store covers and promo images already existed:
--    stores.photo_url, promos.image_url).
-- 2) Public Storage bucket `media` with owner-scoped policies:
--    - anyone can read (public catalogue images);
--    - admins manage everything inside the bucket;
--    - a tenant may write only inside stores/<own store_id>/ and
--      products/<own store_id>/ (paths built by lib/media.ts).
--
-- Run in the Supabase SQL Editor. Verify with: npm run check:rls (35 checks).

alter table public.products add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "media admin all" on storage.objects;
create policy "media admin all" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media tenant write own store" on storage.objects;
create policy "media tenant write own store" on storage.objects for all to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('stores', 'products')
    and exists (
      select 1 from public.store_tenants st
      where st.user_id = auth.uid()
        and st.store_id::text = (storage.foldername(name))[2]
    )
  )
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] in ('stores', 'products')
    and exists (
      select 1 from public.store_tenants st
      where st.user_id = auth.uid()
        and st.store_id::text = (storage.foldername(name))[2]
    )
  );
