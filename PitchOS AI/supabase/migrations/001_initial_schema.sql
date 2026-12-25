-- PitchOS AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  is_demo boolean not null default false,
  intake_complete boolean not null default false,
  subscription_tier text check (subscription_tier in ('founder', 'accelerator', 'vc_partner')),
  subscription_status text check (
    subscription_status in ('active', 'trialing', 'past_due', 'canceled', 'incomplete')
  ),
  subscription_expires_at timestamptz,
  trial_ends_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists profiles_stripe_customer_idx on public.profiles (stripe_customer_id);

-- Company intake + narrative + Q&A
create table if not exists public.company_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  intake jsonb,
  narrative jsonb not null default '[]'::jsonb,
  qa jsonb not null default '[]'::jsonb,
  intake_complete boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Pitch deck slides
create table if not exists public.decks (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  slides jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Investor matches
create table if not exists public.investors (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  matches jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Outreach activity and drafts
create table if not exists public.outreach (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Encrypted-at-rest API keys (server-side only via service role)
create table if not exists public.user_api_keys (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  keys jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Auto-create profile + defaults on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, company, trial_ends_at, subscription_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'company', ''),
    now() + interval '14 days',
    'trialing'
  );

  insert into public.company_profiles (user_id) values (new.id);
  insert into public.decks (user_id) values (new.id);
  insert into public.investors (user_id) values (new.id);
  insert into public.outreach (user_id) values (new.id);
  insert into public.user_api_keys (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.company_profiles enable row level security;
alter table public.decks enable row level security;
alter table public.investors enable row level security;
alter table public.outreach enable row level security;
alter table public.user_api_keys enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own company profile"
  on public.company_profiles for all using (auth.uid() = user_id);

create policy "Users manage own decks"
  on public.decks for all using (auth.uid() = user_id);

create policy "Users manage own investors"
  on public.investors for all using (auth.uid() = user_id);

create policy "Users manage own outreach"
  on public.outreach for all using (auth.uid() = user_id);

create policy "Users read own api keys"
  on public.user_api_keys for select using (auth.uid() = user_id);

create policy "Users update own api keys"
  on public.user_api_keys for update using (auth.uid() = user_id);

-- updated_at triggers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists company_profiles_updated_at on public.company_profiles;
create trigger company_profiles_updated_at
  before update on public.company_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists decks_updated_at on public.decks;
create trigger decks_updated_at
  before update on public.decks
  for each row execute function public.set_updated_at();

drop trigger if exists investors_updated_at on public.investors;
create trigger investors_updated_at
  before update on public.investors
  for each row execute function public.set_updated_at();

drop trigger if exists outreach_updated_at on public.outreach;
create trigger outreach_updated_at
  before update on public.outreach
  for each row execute function public.set_updated_at();
