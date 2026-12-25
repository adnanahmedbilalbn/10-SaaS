-- Ghost Writer AI — production schema

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  industry text not null default '',
  target_audience text not null default '',
  content_goals text not null default '',
  onboarding_complete boolean not null default false,
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('starter', 'pro', 'agency')),
  subscription_status text check (
    subscription_status in ('trialing', 'active', 'past_due', 'canceled', 'expired', 'none')
  ),
  subscription_expires_at timestamptz,
  trial_ends_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists profiles_stripe_customer_idx on public.profiles (stripe_customer_id);

create table if not exists public.voice_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  profile jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null default '',
  content text not null default '',
  platform text not null check (platform in ('linkedin', 'twitter')),
  status text not null default 'draft' check (
    status in ('draft', 'approved', 'published', 'scheduled')
  ),
  topic text not null default '',
  voice_score integer,
  scheduled_at timestamptz,
  published_at timestamptz,
  analytics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_user_id_idx on public.posts (user_id, created_at desc);

create table if not exists public.user_integrations (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  integrations jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    industry,
    target_audience,
    content_goals,
    trial_ends_at,
    subscription_status
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'industry', ''),
    coalesce(new.raw_user_meta_data->>'target_audience', ''),
    coalesce(new.raw_user_meta_data->>'content_goals', ''),
    now() + interval '14 days',
    'trialing'
  );

  insert into public.voice_profiles (user_id) values (new.id);
  insert into public.user_integrations (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.voice_profiles enable row level security;
alter table public.posts enable row level security;
alter table public.user_integrations enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own voice profile"
  on public.voice_profiles for all using (auth.uid() = user_id);

create policy "Users manage own posts"
  on public.posts for all using (auth.uid() = user_id);

create policy "Users manage own integrations"
  on public.user_integrations for all using (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_updated_at on public.posts;
create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();
