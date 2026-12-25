-- GhostWriter AI — Supabase Schema

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  industry text,
  target_audience text,
  content_goals text,
  voice_profile jsonb,
  onboarding_complete boolean default false,
  subscription_tier text check (subscription_tier in ('starter', 'pro', 'agency')),
  stripe_customer_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Posts
create table public.posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  content text not null,
  platform text check (platform in ('linkedin', 'twitter')) not null,
  status text check (status in ('draft', 'approved', 'published', 'scheduled')) default 'draft',
  topic text,
  voice_score integer,
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Post analytics
create table public.post_analytics (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  impressions integer default 0,
  likes integer default 0,
  comments integer default 0,
  profile_clicks integer default 0,
  engagement_rate numeric(5,2) default 0,
  fetched_at timestamptz default now()
);

-- Voice interview responses (raw)
create table public.voice_interviews (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  answers jsonb not null,
  created_at timestamptz default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_analytics enable row level security;
alter table public.voice_interviews enable row level security;

-- Policies: users can only access their own data
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can view own posts" on public.posts
  for select using (auth.uid() = user_id);

create policy "Users can manage own posts" on public.posts
  for all using (auth.uid() = user_id);

create policy "Users can view own analytics" on public.post_analytics
  for select using (
    exists (select 1 from public.posts where posts.id = post_analytics.post_id and posts.user_id = auth.uid())
  );

create policy "Users can view own interviews" on public.voice_interviews
  for select using (auth.uid() = user_id);

create policy "Users can insert own interviews" on public.voice_interviews
  for insert with check (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at trigger
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger posts_updated_at
  before update on public.posts
  for each row execute procedure public.update_updated_at();

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();
