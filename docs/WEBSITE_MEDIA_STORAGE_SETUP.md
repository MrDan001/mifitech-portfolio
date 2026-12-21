# Website media storage setup

The builder media library uses Supabase Storage. Configure this once in the **same Supabase project referenced by the MifiTech app's** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Current project status

The `website-media` bucket and its three owner-folder Storage policies have already been created and verified in the Supabase project currently connected to the MifiTech Vercel app. Re-run the SQL below only when setting up a different Supabase project or restoring the storage configuration.

## 1. Create the bucket and policies

Open that project's SQL Editor and run:

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'website-media',
  'website-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Website owners can list their media" on storage.objects;
create policy "Website owners can list their media"
on storage.objects for select to authenticated
using (
  bucket_id = 'website-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Website owners can upload their media" on storage.objects;
create policy "Website owners can upload their media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'website-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Website owners can delete their media" on storage.objects;
create policy "Website owners can delete their media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'website-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
```

The bucket is public because images selected for published customer websites must load for visitors who are not signed in. Upload, list and delete remain authenticated and restricted to the signed-in user's own top-level folder. The API also verifies ownership of the requested website before every operation.

## 2. Optional bucket override

The app defaults to the bucket name `website-media`. If you use a different bucket name, set the server-only Vercel environment variable `BUILDER_MEDIA_BUCKET` to that exact name for Production, Preview and Development, then redeploy.

Do not add a Supabase service-role key to the browser or to a `NEXT_PUBLIC_` variable. Uploads use the signed-in owner's access token and Storage policies.

## 3. Limits

- Maximum file size: 10 MB.
- Accepted formats: JPG, PNG, WebP, GIF, and AVIF.
- Each website's files are stored under `<user-id>/<site-id>/`.
- The media browser lists the latest 100 assets for that website.
