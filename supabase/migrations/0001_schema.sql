-- CA Companion schema. Run in the Supabase SQL editor (or `supabase db push`).
-- Shared academic data is readable by everyone; everything personal is private via RLS.

-- ───────── helpers ─────────
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- ───────── shared syllabus (public read) ─────────
create table public.subjects (
  id text primary key,
  number int not null unique check (number between 1 and 4),
  name text not null,
  marks int not null check (marks > 0),
  format text not null check (format in ('Subjective', 'Objective (MCQ)'))
);

create table public.chapters (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  sort_order int not null,
  title text not null,
  grp text,
  weightage text,
  unique (subject_id, sort_order)
);
create index chapters_subject_idx on public.chapters(subject_id);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id text not null references public.chapters(id) on delete cascade,
  sort_order int not null,
  title text not null,
  unique (chapter_id, sort_order)
);

-- ───────── personal data ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  language_pref text not null default 'en' check (language_pref in ('en', 'en_te')),
  last_opened_chapter_id text references public.chapters(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  exam_start_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index exam_attempts_one_active on public.exam_attempts(user_id) where is_active;

create table public.coaching_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete set null,
  session_date date not null,
  start_time time,
  end_time time,
  notes text,
  attended boolean not null default true,
  created_at timestamptz not null default now()
);
create index coaching_sessions_user_date_idx on public.coaching_sessions(user_id, session_date);

create table public.chapter_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text not null references public.chapters(id) on delete cascade,
  coaching text not null default 'not_taught' check (coaching in ('not_taught', 'teaching', 'completed')),
  study text not null default 'not_started' check (study in ('not_started', 'learning', 'understood', 'needs_revision')),
  practice text not null default 'not_attempted' check (practice in ('not_attempted', 'in_progress', 'completed')),
  revision text not null default 'not_due' check (revision in ('not_due', 'due', 'completed')),
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);
create trigger chapter_progress_updated before update on public.chapter_progress
  for each row execute function public.set_updated_at();

create table public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete set null,
  title text not null check (length(trim(title)) > 0),
  kind text not null check (kind in ('coaching', 'self_study', 'practice', 'revision')),
  task_date date not null,
  start_time time,
  duration_min int not null default 30 check (duration_min between 5 and 480),
  done boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index study_tasks_user_date_idx on public.study_tasks(user_id, task_date);

-- questions / mocks: owner_id null = shared sample data; otherwise private to the owner
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  chapter_id text not null references public.chapters(id) on delete cascade,
  kind text not null check (kind in ('mcq', 'descriptive')),
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  body text not null,
  options jsonb,
  correct_option int,
  explanation text,
  marks numeric not null default 1 check (marks > 0),
  source text not null default 'sample' check (source in ('sample', 'imported', 'ai_generated')),
  created_at timestamptz not null default now(),
  check (kind <> 'mcq' or (options is not null and correct_option is not null))
);
create index questions_chapter_idx on public.questions(chapter_id);

create table public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  duration_min int not null check (duration_min > 0),
  negative_marking numeric not null default 0 check (negative_marking >= 0),
  total_marks numeric not null check (total_marks > 0),
  created_at timestamptz not null default now()
);

create table public.mock_test_questions (
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  position int not null,
  primary key (mock_test_id, question_id)
);

create table public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  mock_test_id uuid references public.mock_tests(id) on delete set null,
  selected_option int,
  answer_text text,
  is_correct boolean,
  marks_awarded numeric,
  time_taken_sec int,
  attempted_at timestamptz not null default now()
);
create index question_attempts_user_idx on public.question_attempts(user_id, attempted_at desc);

create table public.mock_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  score numeric not null,
  total numeric not null,
  answers jsonb not null default '{}'::jsonb,
  started_at timestamptz not null,
  submitted_at timestamptz not null default now()
);
create index mock_results_user_idx on public.mock_results(user_id, submitted_at desc);

create table public.revision_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete set null,
  front text not null,
  back text not null,
  created_at timestamptz not null default now()
);
create index revision_cards_user_idx on public.revision_cards(user_id);

create table public.revision_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  card_id uuid references public.revision_cards(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete cascade,
  due_date date not null,
  interval_days int not null default 1 check (interval_days >= 0),
  last_reviewed_at timestamptz,
  status text not null default 'due' check (status in ('due', 'completed')),
  check (card_id is not null or chapter_id is not null)
);
create index revision_schedule_due_idx on public.revision_schedule(user_id, due_date);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete set null,
  title text not null default 'Untitled note',
  body text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_user_idx on public.notes(user_id, updated_at desc);
create trigger notes_updated before update on public.notes
  for each row execute function public.set_updated_at();

create table public.resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id text references public.chapters(id) on delete set null,
  kind text not null check (kind in ('youtube', 'website', 'icai', 'pdf')),
  title text not null,
  url text not null check (url ~* '^https?://'),
  description text,
  tags text[] not null default '{}',
  status text not null default 'unseen' check (status in ('unseen', 'in_progress', 'completed')),
  is_favourite boolean not null default false,
  created_at timestamptz not null default now()
);
create index resources_user_idx on public.resources(user_id, created_at desc);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('question', 'resource', 'note', 'chapter')),
  target_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

-- ───────── new user → profile ─────────
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  insert into public.exam_attempts (user_id, label) values (new.id, 'May 2027');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── Row Level Security ─────────
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.topics enable row level security;
create policy "syllabus is public" on public.subjects for select to anon, authenticated using (true);
create policy "syllabus is public" on public.chapters for select to anon, authenticated using (true);
create policy "syllabus is public" on public.topics for select to anon, authenticated using (true);

-- profiles: own row only
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- all other personal tables: full access to own rows only
do $$
declare t text;
begin
  foreach t in array array[
    'exam_attempts','coaching_sessions','chapter_progress','study_tasks','question_attempts',
    'mock_results','revision_cards','revision_schedule','notes','resources','bookmarks'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- questions & mock tests: shared samples (owner_id null) readable by signed-in users, own rows writable
alter table public.questions enable row level security;
create policy "read shared or own" on public.questions for select to authenticated
  using (owner_id is null or owner_id = (select auth.uid()));
create policy "write own" on public.questions for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

alter table public.mock_tests enable row level security;
create policy "read shared or own" on public.mock_tests for select to authenticated
  using (owner_id is null or owner_id = (select auth.uid()));
create policy "write own" on public.mock_tests for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

alter table public.mock_test_questions enable row level security;
create policy "read via parent test" on public.mock_test_questions for select to authenticated
  using (exists (select 1 from public.mock_tests m where m.id = mock_test_id
                 and (m.owner_id is null or m.owner_id = (select auth.uid()))));
create policy "write via own test" on public.mock_test_questions for all to authenticated
  using (exists (select 1 from public.mock_tests m where m.id = mock_test_id and m.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.mock_tests m where m.id = mock_test_id and m.owner_id = (select auth.uid())));
