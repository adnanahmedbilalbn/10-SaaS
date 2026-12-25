-- FlowDiag AI — production schema

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('starter', 'team', 'enterprise')),
  subscription_status text,
  subscription_expires_at timestamptz,
  trial_ends_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  file_name text not null default '',
  meeting_date date,
  duration text default '00:00',
  status text not null default 'processing',
  meeting_type text,
  attendees text[] default '{}',
  transcript jsonb not null default '[]'::jsonb,
  spec jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id, created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, trial_ends_at, subscription_status)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), now() + interval '14 days', 'trialing');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;

create policy "profiles_own" on public.profiles for all using (auth.uid() = id);
create policy "projects_own" on public.projects for all using (auth.uid() = user_id);
