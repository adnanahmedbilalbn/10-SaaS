-- LocalPulse AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  business_name text not null default 'My Business',
  business_type text not null default 'Local Business',
  city text not null default 'Portland',
  owner_first_name text not null default 'Owner',
  is_demo boolean not null default false,
  setup_complete boolean not null default false,
  subscription_tier text check (subscription_tier in ('solo', 'multi', 'chain')),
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

-- Business context (1:1 with profile)
create table if not exists public.business_context (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  cuisine_or_service text not null default '',
  price_point text not null default '$$' check (price_point in ('$', '$$', '$$$', '$$$$')),
  unique_selling_points text[] not null default '{}',
  target_customer text not null default '',
  slowest_days_times text not null default ''
);

-- Reviews
create table if not exists public.reviews (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('google', 'yelp')),
  rating integer not null check (rating between 1 and 5),
  text text not null default '',
  author text not null default '',
  review_date text not null default '',
  status text not null default 'new' check (status in ('new', 'responded', 'draft')),
  response text,
  is_negative boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists reviews_user_id_idx on public.reviews (user_id);

-- Content calendar slots
create table if not exists public.content_calendar (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  day text not null,
  slot_date text not null,
  status text not null default 'empty' check (status in ('posted', 'recommended', 'empty')),
  title text,
  caption text,
  hashtags text[],
  best_time text,
  image_prompt text,
  platform text
);

create index if not exists content_calendar_user_id_idx on public.content_calendar (user_id);

-- Dashboard snapshot (jsonb)
create table if not exists public.user_dashboard (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  data jsonb not null default '{}'::jsonb
);

-- Intelligence data (jsonb)
create table if not exists public.user_intelligence (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  rankings jsonb not null default '[]'::jsonb,
  competitors jsonb not null default '[]'::jsonb,
  neighborhood jsonb not null default '[]'::jsonb
);

-- Campaign data (jsonb)
create table if not exists public.user_campaigns (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  weather_triggers jsonb not null default '[]'::jsonb,
  sms_campaigns jsonb not null default '[]'::jsonb
);

-- Auto-create profile + defaults on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  first_name text;
begin
  first_name := coalesce(
    split_part(new.raw_user_meta_data->>'full_name', ' ', 1),
    'Owner'
  );

  insert into public.profiles (
    id, email, full_name, business_name, business_type, city,
    owner_first_name, trial_ends_at, subscription_status, setup_complete
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'business_name', 'My Business'),
    coalesce(new.raw_user_meta_data->>'business_type', 'Local Business'),
    coalesce(new.raw_user_meta_data->>'city', 'Portland'),
    first_name,
    now() + interval '14 days',
    'trialing',
    false
  );

  insert into public.business_context (user_id) values (new.id);
  insert into public.user_dashboard (user_id) values (new.id);
  insert into public.user_intelligence (user_id) values (new.id);
  insert into public.user_campaigns (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.business_context enable row level security;
alter table public.reviews enable row level security;
alter table public.content_calendar enable row level security;
alter table public.user_dashboard enable row level security;
alter table public.user_intelligence enable row level security;
alter table public.user_campaigns enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own business context"
  on public.business_context for all using (auth.uid() = user_id);

create policy "Users manage own reviews"
  on public.reviews for all using (auth.uid() = user_id);

create policy "Users manage own content calendar"
  on public.content_calendar for all using (auth.uid() = user_id);

create policy "Users manage own dashboard"
  on public.user_dashboard for all using (auth.uid() = user_id);

create policy "Users manage own intelligence"
  on public.user_intelligence for all using (auth.uid() = user_id);

create policy "Users manage own campaigns"
  on public.user_campaigns for all using (auth.uid() = user_id);
