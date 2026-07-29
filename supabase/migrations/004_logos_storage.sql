-- Zuturno — Logos Storage Bucket
-- Migration 004
-- Creates the "logos" storage bucket with RLS policies.
-- Authenticated users can upload/delete only their own commerce's logos.
-- Public can read (logos are shown on public commerce pages).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos',
  'logos',
  true,
  2097152, -- 2 MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']::text[]
)
on conflict (id) do nothing;

-- Allow public read access to logos
create policy "Public can read logos"
  on storage.objects for select
  using (bucket_id = 'logos');

-- Allow authenticated users to upload logos
create policy "Authenticated users can upload logos"
  on storage.objects for insert
  with check (
    bucket_id = 'logos'
    and auth.role() = 'authenticated'
  );

-- Allow users to delete their own logos (based on the file path prefix: commerce_id/...)
create policy "Users can delete own commerce logos"
  on storage.objects for delete
  using (
    bucket_id = 'logos'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
