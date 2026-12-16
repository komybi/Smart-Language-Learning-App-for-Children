-- LittleTalk AI Supabase schema
-- Run in Supabase SQL editor (or as a migration).

create extension if not exists "pgcrypto";

-- Parents (linked to Supabase Auth user)
create table if not exists public.parents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- Child profiles (no full name/phone/location)
create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 20),
  age_group text not null check (age_group in ('4-6','7-9','10-12')),
  avatar text not null default '??',
  preferred_language text not null check (preferred_language in ('en','am','om')),
  daily_goal_minutes int not null default 10 check (daily_goal_minutes between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.learning_languages (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code in ('en','am','om')),
  name text not null,
  native_name text not null
);

insert into public.learning_languages (code, name, native_name) values
  ('en','English','English'),
  ('am','Amharic','????'),
  ('om','Afaan Oromo','Afaan Oromo')
on conflict (code) do nothing;

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  language text not null check (language in ('en','am','om')),
  level text not null check (level in ('beginner','intermediate','advanced')),
  category text not null,
  title text not null,
  description text not null,
  icon text not null default '??',
  order_index int not null default 0,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  score int not null default 0,
  stars int not null default 0,
  completed_at timestamptz,
  unique(child_id, lesson_id)
);

create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete cascade,
  language text not null check (language in ('en','am','om')),
  word text not null,
  translation_en text,
  translation_am text,
  translation_om text,
  pronunciation_hint text,
  image_emoji text,
  audio_text text
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete cascade,
  type text not null,
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer text not null,
  image_emoji text,
  audio_text text
);

create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  quiz_id uuid references public.quizzes(id) on delete set null,
  lesson_id uuid references public.lessons(id) on delete set null,
  correct boolean not null,
  created_at timestamptz not null default now()
);

-- Conversations: store metadata/minimal transcript; do NOT store raw audio by default.
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  language text not null check (language in ('en','am','om')),
  started_at timestamptz not null default now(),
  messages jsonb not null default '[]'::jsonb -- optional, minimal; can be disabled per settings
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  title text not null,
  description text not null,
  icon text not null
);

insert into public.achievements (key, title, description, icon) values
  ('first-convo','First Conversation','Talked with the AI tutor','??'),
  ('english-explorer','English Explorer','Practiced English','????'),
  ('amharic-star','Amharic Star','Practiced Amharic','????'),
  ('oromo-champion','Afaan Oromo Champion','Practiced Afaan Oromo','??'),
  ('pronunciation-hero','Pronunciation Hero','Practiced pronunciation','???'),
  ('story-master','Storytelling Master','Completed a story','??'),
  ('game-star','Game Star','Won a learning game','??'),
  ('five-lessons','Lesson Lover','Completed 5 lessons','??')
on conflict (key) do nothing;

create table if not exists public.child_achievements (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  achievement_key text not null references public.achievements(key) on delete cascade,
  earned_at timestamptz not null default now(),
  unique(child_id, achievement_key)
);

create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade,
  activity_date date not null default current_date,
  minutes_spent int not null default 0,
  lessons_completed int not null default 0,
  stars_earned int not null default 0,
  streak_day int not null default 1,
  unique(child_id, activity_date)
);

create table if not exists public.parental_settings (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles(id) on delete cascade unique,
  daily_limit_minutes int not null default 10 check (daily_limit_minutes between 1 and 120),
  ai_chat_enabled boolean not null default true,
  voice_enabled boolean not null default true,
  allowed_languages text[] not null default array['en','am','om']
);

-- RLS
alter table public.parents enable row level security;
alter table public.child_profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.vocabulary enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_results enable row level security;
alter table public.conversations enable row level security;
alter table public.achievements enable row level security;
alter table public.child_achievements enable row level security;
alter table public.daily_activity enable row level security;
alter table public.parental_settings enable row level security;
alter table public.learning_languages enable row level security;

-- parents: only own row
drop policy if exists "parents_own" on public.parents;
create policy "parents_own" on public.parents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- child_profiles: only parent's children
drop policy if exists "children_own" on public.child_profiles;
create policy "children_own" on public.child_profiles
  for all using (parent_id in (select id from public.parents where user_id = auth.uid()))
  with check (parent_id in (select id from public.parents where user_id = auth.uid()));

-- lessons/vocab/quizzes/achievements/languages are readable by authenticated users
drop policy if exists "lessons_read" on public.lessons;
create policy "lessons_read" on public.lessons for select to authenticated using (true);
drop policy if exists "vocab_read" on public.vocabulary;
create policy "vocab_read" on public.vocabulary for select to authenticated using (true);
drop policy if exists "quizzes_read" on public.quizzes;
create policy "quizzes_read" on public.quizzes for select to authenticated using (true);
drop policy if exists "achievements_read" on public.achievements;
create policy "achievements_read" on public.achievements for select to authenticated using (true);
drop policy if exists "languages_read" on public.learning_languages;
create policy "languages_read" on public.learning_languages for select to authenticated using (true);

-- child-owned tables
drop policy if exists "lesson_progress_own" on public.lesson_progress;
create policy "lesson_progress_own" on public.lesson_progress
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

drop policy if exists "quiz_results_own" on public.quiz_results;
create policy "quiz_results_own" on public.quiz_results
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

drop policy if exists "conversations_own" on public.conversations;
create policy "conversations_own" on public.conversations
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

drop policy if exists "child_achievements_own" on public.child_achievements;
create policy "child_achievements_own" on public.child_achievements
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

drop policy if exists "daily_activity_own" on public.daily_activity;
create policy "daily_activity_own" on public.daily_activity
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

drop policy if exists "parental_settings_own" on public.parental_settings;
create policy "parental_settings_own" on public.parental_settings
  for all using (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()))
  with check (child_id in (select c.id from public.child_profiles c join public.parents p on c.parent_id=p.id where p.user_id=auth.uid()));

-- Create the parent row when an auth user is created.
-- Needed because email confirmation means the app has no session (and therefore no auth.uid())
-- immediately after signUp, so a client-side insert would be rejected by RLS.
create or replace function public.handle_new_parent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.parents (user_id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', 'Parent'))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_parent();
