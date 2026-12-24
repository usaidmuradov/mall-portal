-- 2026-12-24 — newmall: Stage 6.1 seed covers.
--
-- Points every store without a photo at its bundled cover
-- public/images/stores/<slug>.jpg. Copy the images FIRST, then run this in the
-- Supabase SQL Editor (a missing file shows a broken image until it is added).
--
-- To clear the seed covers later: update public.stores set photo_url = null
-- where photo_url like '/images/stores/%';

update public.stores
set photo_url = '/images/stores/' || slug || '.jpg'
where photo_url is null or photo_url = '';
