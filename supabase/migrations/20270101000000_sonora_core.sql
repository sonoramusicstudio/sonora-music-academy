-- SONORA Core Schema v1.0 — clean rebuild
-- Identity · Education · Translation · Resources · Assessment · Progress · Projects · AI · Administration · Certificates

create extension if not exists pgcrypto;

-- ---------------------------- Shared helpers ----------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('admin', 'instructor')
  );
$$;

create or replace function public.is_public_lesson(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.textbook_chapters
    where id = target and status = 'published' and access = 'public'
  );
$$;

-- ---------------------------- IDENTITY ----------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  display_name text not null default '',
  avatar_url text,
  locale text not null default 'en' check (locale in ('en','si','ta')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('student','instructor','admin')),
  granted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index user_roles_user_idx on public.user_roles(user_id);

create table public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  reading_theme text not null default 'midnight' check (reading_theme in ('midnight','paper','sepia')),
  font_scale int not null default 100 check (font_scale between 80 and 140),
  practice_goal_minutes int not null default 15 check (practice_goal_minutes between 5 and 180),
  preferred_locale text not null default 'en' check (preferred_locale in ('en','si','ta')),
  offline_chapters uuid[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- ---------------------------- COURSES & TEXTBOOKS ----------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  level int,
  track text not null default 'core' check (track in ('core','daw')),
  daw_version text,
  title text not null,
  description text not null default '',
  access text not null default 'public' check (access in ('public','paid','private')),
  status text not null default 'published' check (status in ('draft','published','archived')),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  code text not null,
  title text not null,
  summary text not null default '',
  sort_order int not null default 0,
  unique (course_id, code)
);
create index course_modules_course_idx on public.course_modules(course_id, sort_order);

create table public.textbooks (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  slug text not null unique,
  title text not null,
  edition text not null default '1.0',
  description text not null default '',
  language text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.textbook_chapters (
  id uuid primary key default gen_random_uuid(),
  textbook_id uuid not null references public.textbooks(id) on delete cascade,
  module_id uuid references public.course_modules(id) on delete set null,
  slug text not null unique,
  chapter_number int not null,
  title text not null,
  subtitle text not null default '',
  estimated_minutes int not null default 12,
  difficulty text not null default 'foundation' check (difficulty in ('foundation','intermediate','advanced')),
  access text not null default 'public' check (access in ('public','paid','private')),
  status text not null default 'published' check (status in ('draft','review','published','archived')),
  content jsonb not null default '{}'::jsonb,
  formulas jsonb not null default '[]'::jsonb,
  references_list jsonb not null default '[]'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index chapters_textbook_idx on public.textbook_chapters(textbook_id, chapter_number);
create index chapters_module_idx on public.textbook_chapters(module_id);

create table public.textbook_sections (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  section_key text not null,
  heading text not null,
  body text not null default '',
  position int not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  unique (chapter_id, section_key)
);

create table public.lesson_translations (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  locale text not null check (locale in ('en','si','ta')),
  title text not null,
  summary text not null default '',
  body jsonb not null default '{}'::jsonb,
  technical_glossary jsonb not null default '[]'::jsonb,
  review_status text not null default 'draft' check (review_status in ('draft','reviewed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (chapter_id, locale)
);

create table public.lesson_versions (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  version int not null,
  content jsonb not null,
  change_note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (chapter_id, version)
);

-- ---------------------------- RESOURCES ----------------------------
create table public.diagrams (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  slug text not null,
  caption text not null,
  svg_markup text not null,
  alt_text text not null default '',
  unique (chapter_id, slug)
);

create table public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  kind text not null check (kind in ('pdf','link','worksheet','image')),
  title text not null,
  storage_path text,
  external_url text,
  mime_type text,
  size_bytes int,
  created_at timestamptz not null default now()
);

create table public.audio_examples (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  title text not null,
  storage_path text,
  duration_seconds numeric(8,2),
  synthesis_spec jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------- ASSESSMENT ----------------------------
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  title text not null,
  passing_score int not null default 70 check (passing_score between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  locale text not null default 'en' check (locale in ('en','si','ta')),
  prompt text not null,
  options jsonb not null,
  correct_option int not null check (correct_option between 0 and 7),
  explanation text not null default '',
  position int not null default 0
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score int not null,
  total int not null,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts(user_id, created_at desc);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  title text not null,
  instructions text not null default '',
  max_points int not null default 100,
  created_at timestamptz not null default now()
);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '',
  file_path text,
  points int,
  feedback text,
  submitted_at timestamptz not null default now(),
  unique (assignment_id, user_id)
);

-- ---------------------------- PROGRESS ----------------------------
create table public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed')),
  percent int not null default 0 check (percent between 0 and 100),
  last_section text,
  completed_sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, chapter_id)
);
create index progress_user_idx on public.learning_progress(user_id, updated_at desc);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  section_key text,
  label text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, chapter_id, section_key)
);

create table public.user_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  section_key text,
  content text not null,
  highlight text,
  color text not null default 'brass',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text not null,
  title text not null,
  metadata jsonb not null default '{}'::jsonb,
  awarded_at timestamptz not null default now(),
  unique (user_id, code)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  certificate_number text not null unique,
  pdf_path text,
  issued_at timestamptz not null default now()
);

-- ---------------------------- AUDIO PROJECTS ----------------------------
create table public.audio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audio_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.audio_projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes int not null default 0,
  duration_seconds numeric(10,2),
  created_at timestamptz not null default now()
);

create table public.audio_project_settings (
  project_id uuid primary key references public.audio_projects(id) on delete cascade,
  sample_rate int not null default 48000,
  bit_depth int not null default 24,
  buffer_size int not null default 512,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------- AI TUTOR ----------------------------
create table public.tutor_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  locale text not null default 'en' check (locale in ('en','si','ta')),
  title text not null default 'New conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tutor_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.tutor_conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index tutor_messages_conv_idx on public.tutor_messages(conversation_id, created_at);

create table public.tutor_feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.tutor_messages(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating int check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

-- ---------------------------- ADMINISTRATION ----------------------------
create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.content_publications (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.textbook_chapters(id) on delete cascade,
  version_id uuid references public.lesson_versions(id) on delete set null,
  published_by uuid references public.profiles(id) on delete set null,
  notes text not null default '',
  published_at timestamptz not null default now()
);

create table public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------- Triggers ----------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, display_name, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email,''), '@', 1)),
    case when new.raw_user_meta_data->>'locale' in ('en','si','ta')
         then new.raw_user_meta_data->>'locale' else 'en' end
  ) on conflict (id) do nothing;

  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'student') on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','user_preferences','courses','textbooks','textbook_chapters',
    'lesson_translations','lesson_versions','learning_progress','user_notes',
    'audio_projects','audio_project_settings','tutor_conversations','platform_settings'
  ] loop
    execute format('drop trigger if exists trg_%s_updated on public.%I;', t, t);
    execute format('create trigger trg_%s_updated before update on public.%I for each row execute function public.set_updated_at();', t, t);
  end loop;
end $$;
