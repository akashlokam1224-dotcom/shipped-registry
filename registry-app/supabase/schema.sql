-- Run this once in your Supabase project's SQL Editor (Supabase Dashboard -> SQL Editor -> New query)

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  url text not null,
  description text not null default '',
  team text not null default '',
  tags text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  submitted_by text not null,
  reviewer_notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

-- Anyone logged in can see approved projects, plus their own submissions (any status)
create policy "select_approved_or_own"
on public.projects for select
to authenticated
using (
  status = 'approved'
  or submitted_by = auth.jwt() ->> 'email'
);

-- Anyone logged in can submit a project, but it must land as 'pending'
-- and the submitted_by must match their own verified email.
create policy "insert_own_pending"
on public.projects for insert
to authenticated
with check (
  status = 'pending'
  and submitted_by = auth.jwt() ->> 'email'
);

-- No client-side updates or deletes: approvals/declines happen through the
-- /api/admin/* routes using the service role key, which bypasses RLS entirely.
-- This keeps the review step under your control regardless of what a student's
-- browser tries to send.

create index if not exists projects_status_idx on public.projects (status);
create index if not exists projects_created_at_idx on public.projects (created_at desc);
