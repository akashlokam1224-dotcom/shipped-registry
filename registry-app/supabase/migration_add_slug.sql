-- Run this in Supabase SQL Editor ONLY IF you already ran schema.sql before
-- and have existing projects. It adds the new `slug` column without
-- destroying any data, and backfills slugs for existing rows.
-- If you're setting this up fresh, just use schema.sql instead — skip this file.

alter table public.projects add column if not exists slug text;

-- Backfill: turn each existing project's name into a url-safe slug,
-- appending a short suffix of the row's id to guarantee uniqueness.
update public.projects
set slug = lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(id::text, 1, 6)
where slug is null;

alter table public.projects alter column slug set not null;
alter table public.projects add constraint projects_slug_unique unique (slug);
