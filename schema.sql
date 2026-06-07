-- ============================================================
-- RecoveryTracker — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── profiles ────────────────────────────────────────────────
create table if not exists public.profiles (
  id                     uuid primary key references auth.users on delete cascade,
  injury_type            text not null default '',
  injury_side            text not null default 'n/a',
  injury_date            date,
  current_week           int  not null default 1,
  total_recovery_months  int  not null default 6,
  had_surgery            boolean not null default false,
  recovery_goal          text not null default '',
  onboarding_completed   boolean not null default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── exercises ────────────────────────────────────────────────
create table if not exists public.exercises (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users on delete cascade,
  name        text not null,
  category    text not null default 'Other',
  sets        int  not null default 3,
  reps        int  not null default 10,
  frequency   text not null default 'Daily',
  created_at  timestamptz not null default now()
);

alter table public.exercises enable row level security;

create policy "Users manage own exercises"
  on public.exercises for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── daily_logs ───────────────────────────────────────────────
create table if not exists public.daily_logs (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users on delete cascade,
  exercise_id  uuid not null references public.exercises on delete cascade,
  log_date     date not null default current_date,
  completed    boolean not null default false,
  notes        text,
  created_at   timestamptz not null default now(),
  unique (user_id, exercise_id, log_date)
);

alter table public.daily_logs enable row level security;

create policy "Users manage own daily logs"
  on public.daily_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── journal_entries ──────────────────────────────────────────
create table if not exists public.journal_entries (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users on delete cascade,
  week_number  int  not null,
  log_date     date not null default current_date,
  notes        text not null default '',
  created_at   timestamptz not null default now(),
  unique (user_id, log_date)
);

alter table public.journal_entries enable row level security;

create policy "Users manage own journal"
  on public.journal_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── media_uploads ────────────────────────────────────────────
create table if not exists public.media_uploads (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users on delete cascade,
  exercise_id   uuid references public.exercises on delete cascade,
  log_date      date not null default current_date,
  storage_path  text not null,
  media_type    text not null default 'photo',
  created_at    timestamptz not null default now()
);

alter table public.media_uploads
  add column if not exists exercise_id uuid references public.exercises on delete cascade;

alter table public.media_uploads enable row level security;

create policy "Users manage own media"
  on public.media_uploads for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── milestones ───────────────────────────────────────────────
create table if not exists public.milestones (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users on delete cascade,
  type         text not null,
  description  text not null,
  achieved_at  timestamptz not null default now(),
  unique (user_id, type)
);

alter table public.milestones enable row level security;

create policy "Users manage own milestones"
  on public.milestones for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Storage bucket ───────────────────────────────────────────
-- Run this separately in the Supabase Storage section or via API:
-- Create a bucket named "recovery-media" with public access enabled.
-- Then add this RLS policy:

insert into storage.buckets (id, name, public)
  values ('recovery-media', 'recovery-media', true)
  on conflict (id) do nothing;

create policy "Authenticated users upload own media"
  on storage.objects for insert
  with check (bucket_id = 'recovery-media' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Anyone can view media"
  on storage.objects for select
  using (bucket_id = 'recovery-media');

create policy "Users delete own media"
  on storage.objects for delete
  using (bucket_id = 'recovery-media' and auth.uid()::text = (storage.foldername(name))[1]);
