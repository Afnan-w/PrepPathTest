-- PrepPathTest initial schema. Safe to run in the Supabase SQL editor.
-- Every table gets Row Level Security enabled immediately after creation.
-- Re-running only adds policies that are missing — nothing is dropped or deleted.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id text primary key,
  role text not null default 'user',
  created_at timestamptz not null default now()
);
alter table public.user_roles enable row level security;

-- Created after user_roles exists, otherwise SQL functions fail to parse.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()::text and role = 'admin'
  );
$$;

create table if not exists public.profiles (
  user_id text primary key,
  exam text not null,
  target_score numeric not null,
  exam_date date,
  current_level text not null default 'medium',
  daily_minutes integer not null default 30,
  display_name text,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create table if not exists public.exams (
  id text primary key,
  label text not null,
  score_label text not null
);
alter table public.exams enable row level security;

create table if not exists public.sections (
  id text primary key,
  exam_id text not null references public.exams(id),
  label text not null
);
alter table public.sections enable row level security;

create table if not exists public.question_types (
  id text primary key,
  label text not null
);
alter table public.question_types enable row level security;

create table if not exists public.passages (
  id text primary key,
  exam text not null,
  section text not null,
  title text not null,
  text text not null,
  word_count integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.passages enable row level security;

create table if not exists public.questions (
  id text primary key,
  exam text not null,
  section text not null,
  type text not null,
  difficulty text not null,
  topic text not null,
  prompt text not null,
  options jsonb,
  answer jsonb not null,
  explanation text not null,
  passage_id text references public.passages(id),
  audio_script text,
  math boolean not null default false,
  status text not null default 'published',
  created_at timestamptz not null default now()
);
alter table public.questions enable row level security;

create table if not exists public.tests (
  id text primary key,
  title text not null,
  exam text not null,
  mode text not null,
  description text not null,
  total_duration_sec integer not null,
  definition jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.tests enable row level security;

create table if not exists public.test_attempts (
  id text primary key,
  user_id text not null,
  test_id text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  answers jsonb not null default '{}'::jsonb,
  section_times jsonb not null default '{}'::jsonb,
  current_section_id text not null,
  status text not null default 'in-progress',
  adaptive_path jsonb not null default '[]'::jsonb
);
alter table public.test_attempts enable row level security;

create table if not exists public.attempt_answers (
  id bigint generated always as identity primary key,
  attempt_id text not null references public.test_attempts(id) on delete cascade,
  question_id text not null,
  value jsonb,
  flagged boolean not null default false,
  struck jsonb not null default '[]'::jsonb,
  time_sec integer not null default 0,
  user_id text not null
);
alter table public.attempt_answers enable row level security;

create table if not exists public.writing_submissions (
  id text primary key,
  user_id text not null,
  exam text not null,
  task text not null,
  prompt text not null,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.writing_submissions enable row level security;

create table if not exists public.speaking_submissions (
  id text primary key,
  user_id text not null,
  part integer not null,
  prompt text not null,
  transcript text not null,
  duration_sec integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.speaking_submissions enable row level security;

create table if not exists public.feedback_reports (
  id text primary key,
  user_id text not null,
  kind text not null,
  source_id text not null,
  score_label text not null,
  score_value numeric not null,
  criteria jsonb not null default '{}'::jsonb,
  strengths jsonb not null default '[]'::jsonb,
  weaknesses jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  per_question jsonb,
  improved_sample text,
  created_at timestamptz not null default now()
);
alter table public.feedback_reports enable row level security;

create table if not exists public.study_plans (
  id text primary key,
  user_id text not null,
  exam text not null,
  target_score numeric not null,
  created_at timestamptz not null default now()
);
alter table public.study_plans enable row level security;

create table if not exists public.plan_tasks (
  id text primary key,
  plan_id text not null references public.study_plans(id) on delete cascade,
  user_id text not null,
  date date not null,
  title text not null,
  type text not null,
  duration_min integer not null,
  completed boolean not null default false,
  question_ids jsonb not null default '[]'::jsonb
);
alter table public.plan_tasks enable row level security;

create table if not exists public.mistakes (
  id text primary key,
  user_id text not null,
  question_id text not null,
  attempt_id text not null,
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.mistakes enable row level security;

create table if not exists public.flashcards (
  id text primary key,
  user_id text not null,
  exam text not null,
  front text not null,
  back text not null,
  tags jsonb not null default '[]'::jsonb,
  box integer not null default 1,
  due_at timestamptz not null default now(),
  last_reviewed timestamptz
);
alter table public.flashcards enable row level security;

create table if not exists public.lessons (
  id text primary key,
  exam text not null,
  section text not null,
  title text not null,
  summary text not null,
  body jsonb not null,
  minutes integer not null default 5
);
alter table public.lessons enable row level security;

create table if not exists public.content_drafts (
  id text primary key,
  exam text not null,
  section text not null,
  type text not null,
  difficulty text not null,
  topic text not null,
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer text not null,
  explanation text not null,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);
alter table public.content_drafts enable row level security;

create table if not exists public.ai_cache (
  key text primary key,
  value text not null,
  created_at timestamptz not null default now()
);
alter table public.ai_cache enable row level security;

create table if not exists public.ai_usage (
  user_id text not null,
  day text not null,
  count integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;

create table if not exists public.ai_jobs (
  id text primary key,
  user_id text not null,
  kind text not null,
  payload jsonb not null,
  status text not null default 'queued',
  result text,
  error text,
  created_at timestamptz not null default now()
);
alter table public.ai_jobs enable row level security;

-- Indexes
create index if not exists idx_attempts_user on public.test_attempts(user_id, started_at desc);
create index if not exists idx_mistakes_user on public.mistakes(user_id, created_at desc);
create index if not exists idx_flashcards_due on public.flashcards(user_id, due_at);
create index if not exists idx_feedback_user on public.feedback_reports(user_id, created_at desc);
create index if not exists idx_jobs_status on public.ai_jobs(status, created_at);

-- Policies are added only when absent, so this script never removes existing rules.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles' and policyname = 'own profile') then
    create policy "own profile" on public.profiles for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'test_attempts' and policyname = 'own attempts') then
    create policy "own attempts" on public.test_attempts for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'attempt_answers' and policyname = 'own answers') then
    create policy "own answers" on public.attempt_answers for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'writing_submissions' and policyname = 'own writing') then
    create policy "own writing" on public.writing_submissions for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'speaking_submissions' and policyname = 'own speaking') then
    create policy "own speaking" on public.speaking_submissions for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'feedback_reports' and policyname = 'own feedback') then
    create policy "own feedback" on public.feedback_reports for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'study_plans' and policyname = 'own plans') then
    create policy "own plans" on public.study_plans for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plan_tasks' and policyname = 'own tasks') then
    create policy "own tasks" on public.plan_tasks for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'mistakes' and policyname = 'own mistakes') then
    create policy "own mistakes" on public.mistakes for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'flashcards' and policyname = 'own flashcards') then
    create policy "own flashcards" on public.flashcards for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_usage' and policyname = 'own ai usage') then
    create policy "own ai usage" on public.ai_usage for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_jobs' and policyname = 'own ai jobs') then
    create policy "own ai jobs" on public.ai_jobs for all using (user_id = auth.uid()::text) with check (user_id = auth.uid()::text);
  end if;

  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_roles' and policyname = 'roles readable by owner or admin') then
    create policy "roles readable by owner or admin" on public.user_roles for select using (user_id = auth.uid()::text or public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'passages' and policyname = 'content readable by authenticated') then
    create policy "content readable by authenticated" on public.passages for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'questions' and policyname = 'questions readable by authenticated') then
    create policy "questions readable by authenticated" on public.questions for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'tests' and policyname = 'tests readable by authenticated') then
    create policy "tests readable by authenticated" on public.tests for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'lessons' and policyname = 'lessons readable by authenticated') then
    create policy "lessons readable by authenticated" on public.lessons for select to authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'content_drafts' and policyname = 'drafts readable by admin') then
    create policy "drafts readable by admin" on public.content_drafts for select using (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'user_roles' and policyname = 'admin writes roles') then
    create policy "admin writes roles" on public.user_roles for all using (public.is_admin()) with check (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'passages' and policyname = 'admin writes passages') then
    create policy "admin writes passages" on public.passages for all using (public.is_admin()) with check (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'questions' and policyname = 'admin writes questions') then
    create policy "admin writes questions" on public.questions for all using (public.is_admin()) with check (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'tests' and policyname = 'admin writes tests') then
    create policy "admin writes tests" on public.tests for all using (public.is_admin()) with check (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'lessons' and policyname = 'admin writes lessons') then
    create policy "admin writes lessons" on public.lessons for all using (public.is_admin()) with check (public.is_admin());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'content_drafts' and policyname = 'admin writes drafts') then
    create policy "admin writes drafts" on public.content_drafts for all using (public.is_admin()) with check (public.is_admin());
  end if;
end $$;

-- Seed exam lookup values
insert into public.exams (id, label, score_label) values
  ('ielts-academic', 'IELTS Academic', 'Band'),
  ('ielts-general', 'IELTS General', 'Band'),
  ('sat', 'SAT', 'Score')
on conflict (id) do nothing;
