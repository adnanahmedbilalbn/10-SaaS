-- ReviewIQ AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  app_name text not null default '',
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('solo', 'team', 'scale')),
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

-- Connected review sources
create table if not exists public.connected_sources (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (
    source in ('app_store', 'google_play', 'g2', 'capterra', 'trustpilot', 'amazon', 'csv')
  ),
  name text not null,
  connected boolean not null default false,
  review_count integer not null default 0,
  last_sync timestamptz,
  status text not null default 'idle' check (
    status in ('idle', 'syncing', 'error', 'connected')
  ),
  created_at timestamptz not null default now()
);

create index if not exists connected_sources_user_idx on public.connected_sources (user_id);

-- Reviews
create table if not exists public.reviews (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (
    source in ('app_store', 'google_play', 'g2', 'capterra', 'trustpilot', 'amazon', 'csv')
  ),
  rating integer not null check (rating between 1 and 5),
  title text not null default '',
  text text not null default '',
  author text not null default '',
  date timestamptz not null default now(),
  sentiment text not null default 'neutral' check (sentiment in ('positive', 'negative', 'neutral')),
  sentiment_score integer not null default 50,
  topics text[] not null default '{}',
  status text not null default 'new' check (
    status in ('new', 'responded', 'ticket_created', 'archived')
  ),
  response text,
  version text,
  created_at timestamptz not null default now()
);

create index if not exists reviews_user_idx on public.reviews (user_id, date desc);
create index if not exists reviews_status_idx on public.reviews (user_id, status);

-- Topic clusters
create table if not exists public.topic_clusters (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  review_count integer not null default 0,
  avg_sentiment numeric not null default 50,
  trend text not null default 'stable' check (trend in ('up', 'down', 'stable')),
  trend_percent integer not null default 0,
  sample_quote text not null default '',
  sentiment_breakdown jsonb not null default '{"positive":0,"negative":0,"neutral":0}'::jsonb,
  version_correlation text,
  review_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists topic_clusters_user_idx on public.topic_clusters (user_id, review_count desc);

-- Product roadmap (JSON document per user)
create table if not exists public.user_roadmaps (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  roadmap jsonb not null default '{
    "top_features": [],
    "top_bugs": [],
    "praise_items": [],
    "competitive_mentions": [],
    "generated_at": null
  }'::jsonb,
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
  insert into public.profiles (id, email, full_name, company, app_name, trial_ends_at, subscription_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'company', ''),
    coalesce(new.raw_user_meta_data->>'app_name', ''),
    now() + interval '14 days',
    'trialing'
  );

  insert into public.user_api_keys (user_id) values (new.id);
  insert into public.user_roadmaps (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.connected_sources enable row level security;
alter table public.reviews enable row level security;
alter table public.topic_clusters enable row level security;
alter table public.user_roadmaps enable row level security;
alter table public.user_api_keys enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own sources"
  on public.connected_sources for all using (auth.uid() = user_id);

create policy "Users manage own reviews"
  on public.reviews for all using (auth.uid() = user_id);

create policy "Users manage own clusters"
  on public.topic_clusters for all using (auth.uid() = user_id);

create policy "Users read own roadmap"
  on public.user_roadmaps for select using (auth.uid() = user_id);

create policy "Users update own roadmap"
  on public.user_roadmaps for update using (auth.uid() = user_id);

create policy "Users read own api keys"
  on public.user_api_keys for select using (auth.uid() = user_id);

create policy "Users update own api keys"
  on public.user_api_keys for update using (auth.uid() = user_id);
