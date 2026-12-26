-- Progressa Complete PostgreSQL Schema for Supabase
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Roles table
create table if not exists public.roles (
  id text primary key check (id in ('admin', 'coordinator', 'member')),
  label text not null,
  description text default '',
  created_at timestamptz not null default now()
);

insert into public.roles (id, label, description) values
  ('admin', 'Admin', 'Full access to manage initiatives, milestones, users, and system settings.'),
  ('coordinator', 'Coordinator', 'Can create & edit initiatives, assign tasks, update progress, and post updates.'),
  ('member', 'Community Member', 'Can browse initiatives, track progress, and participate in discussions.')
on conflict (id) do nothing;

-- 2. Users / Profiles table (linked to Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  community_name text default '',
  location text default '',
  bio text default '',
  role_id text not null default 'member' references public.roles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text default '',
  created_at timestamptz not null default now()
);

insert into public.categories (name, description) values
  ('Education', 'Schools, coding mentorship, and literacy programs.'),
  ('Environment', 'Tree planting, cleanups, and sustainability drives.'),
  ('Health', 'Preventive screenings, wellness camps, and nutrition.'),
  ('Community Development', 'Infrastructure, safety, and neighborhood upgrades.'),
  ('Social Welfare', 'Food pantries, shelter support, and family aid.')
on conflict (name) do nothing;

-- 4. Initiatives table
create table if not exists public.initiatives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text not null check (category in ('Education', 'Environment', 'Health', 'Community Development', 'Social Welfare')),
  category_id uuid references public.categories(id),
  status text not null default 'Planned' check (status in ('Planned', 'Active', 'Completed', 'On Hold')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  lead_name text not null,
  coordinator_id uuid references public.profiles(id) on delete set null,
  location text default '',
  district text default '',
  city text default '',
  community text default '',
  start_date date,
  target_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  budget_allocated numeric(12, 2) default 0,
  budget_spent numeric(12, 2) default 0,
  volunteers_count integer default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Milestones table
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Tasks table (coordinator-to-member assignments)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid references public.initiatives(id) on delete cascade,
  title text not null,
  assignee_name text not null,
  assignee_id uuid references public.profiles(id) on delete set null,
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Pending' check (status in ('Pending', 'In Progress', 'Completed')),
  due_date date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Progress Updates / Activity Updates table
create table if not exists public.progress_updates (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid references public.initiatives(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  percentage integer check (percentage >= 0 and percentage <= 100),
  status_indicator text check (status_indicator in ('Planned', 'Active', 'Completed', 'On Hold')),
  update_date date default current_date,
  message text not null,
  created_at timestamptz not null default now()
);

-- 8. Comments / Discussions table
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid references public.initiatives(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  post_type text not null default 'Comment' check (post_type in ('Comment', 'Suggestion', 'Update')),
  message text not null,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 9. Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  initiative_id uuid references public.initiatives(id) on delete cascade,
  type text not null check (type in ('assignment', 'progress', 'deadline', 'completed')),
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes for fast queries
create index if not exists idx_profiles_role on public.profiles(role_id);
create index if not exists idx_initiatives_status on public.initiatives(status);
create index if not exists idx_initiatives_category on public.initiatives(category);
create index if not exists idx_initiatives_location on public.initiatives(district, city, community);
create index if not exists idx_milestones_initiative on public.milestones(initiative_id);
create index if not exists idx_tasks_initiative on public.tasks(initiative_id);
create index if not exists idx_tasks_status on public.tasks(status);
create index if not exists idx_progress_updates_initiative on public.progress_updates(initiative_id);
create index if not exists idx_comments_initiative on public.comments(initiative_id);
create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_initiatives_updated_at on public.initiatives;
create trigger set_initiatives_updated_at
  before update on public.initiatives
  for each row execute function public.handle_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.handle_updated_at();

-- Helper function to check current user's role safely
create or replace function public.current_user_role()
returns text as $$
  select role_id from public.profiles where id = auth.uid();
$$ language sql stable security definer;

-- Enable Row Level Security (RLS) on ALL tables
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.initiatives enable row level security;
alter table public.milestones enable row level security;
alter table public.tasks enable row level security;
alter table public.progress_updates enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;

-- Roles & Categories: readable by everyone
create policy "Public read roles" on public.roles for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Admin manage categories" on public.categories for all
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Profiles: authenticated users can view profiles and update their own
create policy "Authenticated read profiles" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Initiatives: public read; admin/coordinator create & update; admin delete
create policy "Public read initiatives" on public.initiatives for select using (true);
create policy "Staff insert initiatives" on public.initiatives for insert
  with check (public.current_user_role() in ('admin', 'coordinator'));
create policy "Staff update initiatives" on public.initiatives for update
  using (public.current_user_role() in ('admin', 'coordinator'));
create policy "Admin delete initiatives" on public.initiatives for delete
  using (public.current_user_role() = 'admin');

-- Milestones: public read; admin/coordinator write
create policy "Public read milestones" on public.milestones for select using (true);
create policy "Staff manage milestones" on public.milestones for all
  using (public.current_user_role() in ('admin', 'coordinator'))
  with check (public.current_user_role() in ('admin', 'coordinator'));

-- Tasks: public read; admin/coordinator assign & delete; authenticated users can update status
create policy "Public read tasks" on public.tasks for select using (true);
create policy "Staff insert tasks" on public.tasks for insert
  with check (public.current_user_role() in ('admin', 'coordinator'));
create policy "Authenticated update tasks" on public.tasks for update
  using (auth.role() = 'authenticated');
create policy "Staff delete tasks" on public.tasks for delete
  using (public.current_user_role() in ('admin', 'coordinator'));

-- Progress Updates: public read; authenticated users can insert
create policy "Public read progress updates" on public.progress_updates for select using (true);
create policy "Authenticated insert progress updates" on public.progress_updates for insert
  with check (auth.role() = 'authenticated');
create policy "Admin delete progress updates" on public.progress_updates for delete
  using (public.current_user_role() = 'admin');

-- Comments: public read; authenticated users can insert & update own
create policy "Public read comments" on public.comments for select using (true);
create policy "Authenticated insert comments" on public.comments for insert
  with check (auth.role() = 'authenticated');
create policy "Users update own comments" on public.comments for update
  using (auth.uid() = author_id);
create policy "Users or admin delete comments" on public.comments for delete
  using (auth.uid() = author_id or public.current_user_role() = 'admin');

-- Notifications: users read & mark read only their own notifications
create policy "Users read own notifications" on public.notifications for select
  using (auth.uid() = user_id or user_id is null);
create policy "Users update own notifications" on public.notifications for update
  using (auth.uid() = user_id);
create policy "Authenticated insert notifications" on public.notifications for insert
  with check (auth.role() = 'authenticated');
