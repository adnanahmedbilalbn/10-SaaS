-- ClassroomOS AI — production schema

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null check (role in ('teacher', 'student')) default 'teacher',
  grade_level integer,
  subject text default 'Math',
  class_id uuid,
  avatar_url text,
  streak integer default 0,
  student_record_id text,
  is_demo boolean not null default false,
  subscription_tier text check (subscription_tier in ('classroom', 'school', 'district')),
  subscription_status text,
  subscription_expires_at timestamptz,
  trial_ends_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  subject text not null default 'Math',
  grade_level integer not null default 7,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add constraint profiles_class_id_fkey
  foreign key (class_id) references public.classes (id) on delete set null;

create table if not exists public.concepts (
  id text primary key,
  name text not null,
  subject text not null,
  grade integer not null,
  prerequisites text[] not null default '{}',
  description text not null default '',
  is_visual boolean default false,
  desmos_expression text
);

create table if not exists public.students (
  id text primary key,
  class_id uuid not null references public.classes (id) on delete cascade,
  name text not null,
  email text not null,
  grade integer not null,
  subjects text[] not null default '{}',
  avatar_url text,
  status text not null default 'active',
  streak integer not null default 0,
  last_active timestamptz,
  current_concept text,
  parent_email text,
  concept_mastery jsonb not null default '[]'::jsonb,
  recent_sessions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.placement_questions (
  id text primary key,
  concept_id text not null references public.concepts (id),
  question text not null,
  options jsonb not null,
  correct_index integer not null,
  difficulty integer not null default 1
);

create table if not exists public.practice_problems (
  id text primary key,
  concept_id text not null references public.concepts (id),
  question text not null,
  answer text not null,
  hint text,
  explanation text,
  type text not null default 'multiple_choice',
  options jsonb
);

create table if not exists public.placement_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  answers jsonb not null,
  mastery jsonb not null,
  start_concept text,
  completed_at timestamptz not null default now()
);

create table if not exists public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  concept_id text not null,
  problem_id text not null,
  student_answer text not null,
  correct boolean not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role, trial_ends_at, subscription_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'teacher'),
    now() + interval '14 days',
    'trialing'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.placement_results enable row level security;
alter table public.practice_attempts enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "classes_teacher" on public.classes for all using (auth.uid() = teacher_id);
create policy "students_teacher" on public.students for all using (
  class_id in (select id from public.classes where teacher_id = auth.uid())
);
create policy "students_self_read" on public.students for select using (
  id in (select student_record_id from public.profiles where id = auth.uid())
);
create policy "placement_own" on public.placement_results for all using (auth.uid() = user_id);
create policy "attempts_own" on public.practice_attempts for all using (auth.uid() = user_id);

create policy "concepts_read" on public.concepts for select using (true);
create policy "placement_q_read" on public.placement_questions for select using (true);
create policy "practice_read" on public.practice_problems for select using (true);
