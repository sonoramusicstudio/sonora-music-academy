-- SONORA Security Policies — RLS + Storage (separate from database policies)

-- ---------------------------- Enable RLS everywhere ----------------------------
do $$
declare t text;
begin
  for t in select table_name from information_schema.tables
           where table_schema = 'public' and table_type = 'BASE TABLE'
  loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('alter table public.%I force row level security;', t);
  end loop;
end $$;

-- ---------------------------- IDENTITY ----------------------------
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select
  using (id = auth.uid() or public.is_staff());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists roles_self_read on public.user_roles;
create policy roles_self_read on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists roles_admin_write on public.user_roles;
create policy roles_admin_write on public.user_roles for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists prefs_owner on public.user_preferences;
create policy prefs_owner on public.user_preferences for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------- PUBLIC EDUCATIONAL CONTENT ----------------------------
-- Published + public lessons are readable anonymously; staff can read drafts;
-- paid/private lessons are hidden from students unless explicitly granted.
drop policy if exists courses_read on public.courses;
create policy courses_read on public.courses for select
  using ((status = 'published' and access = 'public') or public.is_staff());

drop policy if exists courses_staff_write on public.courses;
create policy courses_staff_write on public.courses for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists modules_read on public.course_modules;
create policy modules_read on public.course_modules for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.is_staff())));

drop policy if exists modules_staff_write on public.course_modules;
create policy modules_staff_write on public.course_modules for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists textbooks_read on public.textbooks;
create policy textbooks_read on public.textbooks for select
  using (exists (select 1 from public.courses c where c.id = course_id and (c.status = 'published' or public.is_staff())));

drop policy if exists textbooks_staff_write on public.textbooks;
create policy textbooks_staff_write on public.textbooks for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists chapters_read on public.textbook_chapters;
create policy chapters_read on public.textbook_chapters for select
  using ((status = 'published' and access = 'public') or public.is_staff());

drop policy if exists chapters_staff_write on public.textbook_chapters;
create policy chapters_staff_write on public.textbook_chapters for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists sections_read on public.textbook_sections;
create policy sections_read on public.textbook_sections for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists sections_staff_write on public.textbook_sections;
create policy sections_staff_write on public.textbook_sections for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists translations_read on public.lesson_translations;
create policy translations_read on public.lesson_translations for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists translations_staff_write on public.lesson_translations;
create policy translations_staff_write on public.lesson_translations for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists versions_staff_only on public.lesson_versions;
create policy versions_staff_only on public.lesson_versions for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists diagrams_read on public.diagrams;
create policy diagrams_read on public.diagrams for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists diagrams_staff_write on public.diagrams;
create policy diagrams_staff_write on public.diagrams for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists resources_read on public.lesson_resources;
create policy resources_read on public.lesson_resources for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists resources_staff_write on public.lesson_resources;
create policy resources_staff_write on public.lesson_resources for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists audio_examples_read on public.audio_examples;
create policy audio_examples_read on public.audio_examples for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists audio_examples_staff_write on public.audio_examples;
create policy audio_examples_staff_write on public.audio_examples for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists quizzes_read on public.quizzes;
create policy quizzes_read on public.quizzes for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists quizzes_staff_write on public.quizzes;
create policy quizzes_staff_write on public.quizzes for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists quiz_questions_read on public.quiz_questions;
create policy quiz_questions_read on public.quiz_questions for select
  using (exists (select 1 from public.quizzes q where q.id = quiz_id and public.is_public_lesson(q.chapter_id)) or public.is_staff());

drop policy if exists quiz_questions_staff_write on public.quiz_questions;
create policy quiz_questions_staff_write on public.quiz_questions for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists assignments_read on public.assignments;
create policy assignments_read on public.assignments for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists assignments_staff_write on public.assignments;
create policy assignments_staff_write on public.assignments for all
  using (public.is_staff()) with check (public.is_staff());

drop policy if exists assignment_sub_owner on public.assignment_submissions;
create policy assignment_sub_owner on public.assignment_submissions for all
  using (user_id = auth.uid() or public.is_staff()) with check (user_id = auth.uid());

-- ---------------------------- PRIVATE USER DATA ----------------------------
drop policy if exists attempts_owner on public.quiz_attempts;
create policy attempts_owner on public.quiz_attempts for all
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());

drop policy if exists progress_owner on public.learning_progress;
create policy progress_owner on public.learning_progress for all
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());

drop policy if exists bookmarks_owner on public.bookmarks;
create policy bookmarks_owner on public.bookmarks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists notes_owner on public.user_notes;
create policy notes_owner on public.user_notes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists achievements_owner on public.achievements;
create policy achievements_owner on public.achievements for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists achievements_admin_write on public.achievements;
create policy achievements_admin_write on public.achievements for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists certificates_owner on public.certificates;
create policy certificates_owner on public.certificates for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists certificates_admin_write on public.certificates;
create policy certificates_admin_write on public.certificates for all
  using (public.is_admin()) with check (public.is_admin());

-- Audio projects: strictly owner-only, never public
drop policy if exists audio_projects_owner on public.audio_projects;
create policy audio_projects_owner on public.audio_projects for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists audio_files_owner on public.audio_files;
create policy audio_files_owner on public.audio_files for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists audio_project_settings_owner on public.audio_project_settings;
create policy audio_project_settings_owner on public.audio_project_settings for all
  using (exists (select 1 from public.audio_projects p where p.id = project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.audio_projects p where p.id = project_id and p.user_id = auth.uid()));

-- AI tutor conversations stay private
drop policy if exists tutor_conversations_owner on public.tutor_conversations;
create policy tutor_conversations_owner on public.tutor_conversations for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists tutor_messages_owner on public.tutor_messages;
create policy tutor_messages_owner on public.tutor_messages for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists tutor_feedback_owner on public.tutor_feedback;
create policy tutor_feedback_owner on public.tutor_feedback for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Admin-only tables
drop policy if exists audit_admin on public.admin_audit_logs;
create policy audit_admin on public.admin_audit_logs for select
  using (public.is_admin());

drop policy if exists audit_insert_staff on public.admin_audit_logs;
create policy audit_insert_staff on public.admin_audit_logs for insert
  with check (actor_id = auth.uid() and public.is_staff());

drop policy if exists publications_read on public.content_publications;
create policy publications_read on public.content_publications for select
  using (public.is_public_lesson(chapter_id) or public.is_staff());

drop policy if exists publications_admin_write on public.content_publications;
create policy publications_admin_write on public.content_publications for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_read on public.platform_settings;
create policy settings_read on public.platform_settings for select using (true);

drop policy if exists settings_admin_write on public.platform_settings;
create policy settings_admin_write on public.platform_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------- STORAGE BUCKETS ----------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('chapter-assets', 'chapter-assets', true, 10485760, array['image/png','image/jpeg','image/webp','image/svg+xml','application/pdf']),
  ('audio-demos', 'audio-demos', true, 20971520, array['audio/wav','audio/mpeg','audio/ogg','audio/mp4']),
  ('user-audio', 'user-audio', false, 52428800, array['audio/wav','audio/mpeg','audio/ogg','audio/mp4','audio/webm']),
  ('certificates', 'certificates', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

-- Public read for public educational assets
drop policy if exists sonora_public_assets_read on storage.objects;
create policy sonora_public_assets_read on storage.objects for select
  using (bucket_id in ('chapter-assets','audio-demos'));

drop policy if exists sonora_public_assets_staff_write on storage.objects;
create policy sonora_public_assets_staff_write on storage.objects for all
  using (bucket_id in ('chapter-assets','audio-demos') and public.is_staff())
  with check (bucket_id in ('chapter-assets','audio-demos') and public.is_staff());

-- Private user audio: first path segment must equal auth.uid()
drop policy if exists sonora_private_audio_owner on storage.objects;
create policy sonora_private_audio_owner on storage.objects for all
  using (bucket_id = 'user-audio' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'user-audio' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists sonora_certificates_owner on storage.objects;
create policy sonora_certificates_owner on storage.objects for select
  using (bucket_id = 'certificates' and (storage.foldername(name))[1] = auth.uid()::text);
