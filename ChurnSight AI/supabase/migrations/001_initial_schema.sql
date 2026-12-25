-- ChurnSight AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('growth', 'scale', 'enterprise')),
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

-- Customer accounts (B2B accounts being monitored for churn)
create table if not exists public.accounts (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  company text not null,
  mrr numeric not null default 0,
  plan text not null default 'Growth',
  health_score integer not null default 50,
  risk_level text not null default 'medium' check (
    risk_level in ('critical', 'high', 'medium', 'low', 'safe')
  ),
  risk_score integer not null default 50,
  days_since_login integer not null default 0,
  open_tickets integer not null default 0,
  trend text not null default 'stable' check (trend in ('up', 'down', 'stable')),
  contract_end_date date,
  active_users integer not null default 0,
  total_users integer not null default 0,
  last_login date,
  features_used text[] not null default '{}',
  diagnosis text[] not null default '{}',
  recommended_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists accounts_user_id_idx on public.accounts (user_id);
create index if not exists accounts_risk_score_idx on public.accounts (user_id, risk_score desc);

-- Activity timeline per account
create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),
  account_id text not null references public.accounts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (
    type in ('login', 'feature', 'support', 'email', 'payment', 'alert')
  ),
  title text not null,
  description text,
  event_timestamp timestamptz not null default now()
);

create index if not exists activity_events_account_idx on public.activity_events (account_id, event_timestamp desc);

-- Encrypted-at-rest API keys (server-side only via service role)
create table if not exists public.user_api_keys (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  keys jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Alert configuration
create table if not exists public.user_alert_configs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  new_high_risk boolean not null default true,
  risk_change_threshold integer not null default 20,
  inactive_login_days integer not null default 30,
  renewal_risk_threshold integer not null default 60,
  slack_enabled boolean not null default false,
  email_enabled boolean not null default true,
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
  insert into public.user_alert_configs (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.activity_events enable row level security;
alter table public.user_api_keys enable row level security;
alter table public.user_alert_configs enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own accounts"
  on public.accounts for all using (auth.uid() = user_id);

create policy "Users manage own activities"
  on public.activity_events for all using (auth.uid() = user_id);

create policy "Users read own api keys"
  on public.user_api_keys for select using (auth.uid() = user_id);

create policy "Users update own api keys"
  on public.user_api_keys for update using (auth.uid() = user_id);

create policy "Users read own alert config"
  on public.user_alert_configs for select using (auth.uid() = user_id);

create policy "Users update own alert config"
  on public.user_alert_configs for update using (auth.uid() = user_id);

-- updated_at trigger for accounts
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists accounts_updated_at on public.accounts;
create trigger accounts_updated_at
  before update on public.accounts
  for each row execute function public.set_updated_at();
