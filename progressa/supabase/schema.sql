-- Progressa PostgreSQL Schema for Supabase
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Initiatives table
create table if not exists public.initiatives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text not null check (category in ('Education', 'Environment', 'Health', 'Community Development', 'Social Welfare')),
  status text not null default 'Planned' check (status in ('Planned', 'Active', 'Completed', 'On Hold')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  lead_name text not null,
  location text default '',
  start_date date,
  target_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  budget_allocated numeric(12, 2) default 0,
  budget_spent numeric(12, 2) default 0,
  volunteers_count integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Milestones table
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Activity Updates table
create table if not exists public.activity_updates (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid references public.initiatives(id) on delete cascade,
  author_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_initiatives_status on public.initiatives(status);
create index if not exists idx_initiatives_category on public.initiatives(category);
create index if not exists idx_milestones_initiative on public.milestones(initiative_id);
create index if not exists idx_updates_initiative on public.activity_updates(initiative_id);

-- Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_initiatives_updated_at on public.initiatives;
create trigger set_initiatives_updated_at
  before update on public.initiatives
  for each row execute function public.handle_updated_at();

-- Enable Row Level Security (RLS)
alter table public.initiatives enable row level security;
alter table public.milestones enable row level security;
alter table public.activity_updates enable row level security;

-- Public read/write policies for quick setup (tighten with auth.uid() for production)
create policy "Allow public read initiatives" on public.initiatives for select using (true);
create policy "Allow public insert initiatives" on public.initiatives for insert with check (true);
create policy "Allow public update initiatives" on public.initiatives for update using (true);
create policy "Allow public delete initiatives" on public.initiatives for delete using (true);

create policy "Allow public read milestones" on public.milestones for select using (true);
create policy "Allow public insert milestones" on public.milestones for insert with check (true);
create policy "Allow public update milestones" on public.milestones for update using (true);
create policy "Allow public delete milestones" on public.milestones for delete using (true);

create policy "Allow public read updates" on public.activity_updates for select using (true);
create policy "Allow public insert updates" on public.activity_updates for insert with check (true);
create policy "Allow public delete updates" on public.activity_updates for delete using (true);

-- 4. User Profiles & Roles (admin, coordinator, member)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  community_name text default '',
  location text default '',
  role text not null default 'member' check (role in ('admin', 'coordinator', 'member')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view profiles" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
