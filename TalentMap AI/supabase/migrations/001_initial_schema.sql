-- TalentMap AI — production schema
-- Run via Supabase CLI or SQL editor

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  company text not null default '',
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('recruiter', 'team', 'enterprise')),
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

-- Talent searches
create table if not exists public.searches (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  seniority text not null default 'mid' check (
    seniority in ('junior', 'mid', 'senior', 'staff', 'principal', 'executive')
  ),
  skills_required text[] not null default '{}',
  skills_nice text[] not null default '{}',
  years_min integer not null default 0,
  years_max integer not null default 20,
  company_types text[] not null default '{}',
  industries text[] not null default '{}',
  target_companies text[] not null default '{}',
  academic_required boolean not null default false,
  source_github boolean not null default true,
  source_linkedin boolean not null default true,
  source_academic boolean not null default false,
  status text not null default 'draft' check (
    status in ('draft', 'sourcing', 'active', 'completed')
  ),
  candidate_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists searches_user_id_idx on public.searches (user_id, created_at desc);

-- Sourced candidates
create table if not exists public.candidates (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  search_id text not null references public.searches (id) on delete cascade,
  name text not null,
  photo_url text,
  current_role text not null default '',
  company text not null default '',
  location text not null default '',
  match_score integer not null default 0,
  match_explanation text not null default '',
  source text not null default 'github' check (source in ('github', 'linkedin', 'academic')),
  signal_bullets text[] not null default '{}',
  email text,
  linkedin_url text,
  github_url text,
  status text not null default 'sourced' check (
    status in (
      'sourced', 'reviewed', 'emailed', 'replied', 'interview',
      'offer', 'closed', 'declined', 'skipped'
    )
  ),
  skills text[] not null default '{}',
  github_data jsonb,
  linkedin_data jsonb,
  research_data jsonb,
  ai_assessment jsonb,
  outreach_email text,
  outreach_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists candidates_user_id_idx on public.candidates (user_id, created_at desc);
create index if not exists candidates_search_id_idx on public.candidates (search_id);
create index if not exists candidates_status_idx on public.candidates (user_id, status);

-- Outreach events (metadata jsonb for extensibility)
create table if not exists public.outreach_events (
  id text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  candidate_id text not null references public.candidates (id) on delete cascade,
  search_id text not null references public.searches (id) on delete cascade,
  subject text not null,
  body text not null,
  sent_at timestamptz not null default now(),
  opened boolean not null default false,
  replied boolean not null default false,
  reply_at timestamptz,
  personalization_type text not null default 'generic',
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists outreach_user_id_idx on public.outreach_events (user_id, sent_at desc);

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

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.searches enable row level security;
alter table public.candidates enable row level security;
alter table public.outreach_events enable row level security;
alter table public.user_api_keys enable row level security;

create policy "Users read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own searches"
  on public.searches for all using (auth.uid() = user_id);

create policy "Users manage own candidates"
  on public.candidates for all using (auth.uid() = user_id);

create policy "Users manage own outreach"
  on public.outreach_events for all using (auth.uid() = user_id);

create policy "Users read own api keys"
  on public.user_api_keys for select using (auth.uid() = user_id);

create policy "Users update own api keys"
  on public.user_api_keys for update using (auth.uid() = user_id);
