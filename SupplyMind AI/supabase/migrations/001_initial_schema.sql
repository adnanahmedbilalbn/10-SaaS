-- SupplyMind AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('starter', 'growth', 'enterprise')),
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

-- Suppliers being monitored
create table if not exists public.suppliers (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  country text not null,
  city text not null default '',
  category text not null default 'General',
  spend_percent numeric not null default 10,
  lead_time_weeks integer not null default 4,
  has_alternative boolean not null default false,
  criticality integer not null default 3 check (criticality between 1 and 5),
  risk_score integer not null default 50,
  risk_level text not null default 'medium' check (risk_level in ('high', 'medium', 'low')),
  lat numeric not null default 0,
  lng numeric not null default 0,
  status text not null default 'monitoring' check (status in ('monitoring', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists suppliers_user_id_idx on public.suppliers (user_id);
create index if not exists suppliers_risk_score_idx on public.suppliers (user_id, risk_score desc);

-- Risk events feed
create table if not exists public.risk_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  supplier_id text not null references public.suppliers (id) on delete cascade,
  supplier_name text not null,
  type text not null check (
    type in ('geopolitical', 'weather', 'financial', 'logistics', 'port')
  ),
  severity text not null check (severity in ('high', 'medium', 'low')),
  title text not null,
  description text,
  event_timestamp timestamptz not null default now()
);

create index if not exists risk_events_user_idx on public.risk_events (user_id, event_timestamp desc);

-- Alert configuration
create table if not exists public.alert_configs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  risk_score_increase integer not null default 10,
  news_events boolean not null default true,
  weather_radius_km integer not null default 100,
  port_congestion boolean not null default true,
  notify_email boolean not null default true,
  notify_slack boolean not null default false,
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

  insert into public.user_api_keys (user_id) values (new.id);
  insert into public.alert_configs (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.suppliers enable row level security;
alter table public.risk_events enable row level security;
alter table public.alert_configs enable row level security;
alter table public.user_api_keys enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own suppliers"
  on public.suppliers for all using (auth.uid() = user_id);

create policy "Users manage own risk events"
  on public.risk_events for all using (auth.uid() = user_id);

create policy "Users read own alert config"
  on public.alert_configs for select using (auth.uid() = user_id);

create policy "Users update own alert config"
  on public.alert_configs for update using (auth.uid() = user_id);

create policy "Users read own api keys"
  on public.user_api_keys for select using (auth.uid() = user_id);

create policy "Users update own api keys"
  on public.user_api_keys for update using (auth.uid() = user_id);

-- updated_at trigger for suppliers
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists suppliers_updated_at on public.suppliers;
create trigger suppliers_updated_at
  before update on public.suppliers
  for each row execute function public.set_updated_at();
