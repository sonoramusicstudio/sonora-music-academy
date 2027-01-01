-- SONORA — Initial database schema (identity, education, content, assessment, progress, audio, AI, admin)
-- All tables use UUIDs, timestamps, indexes, constraints and Row Level Security.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.sonora_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE OR REPLACE FUNCTION public.sonora_handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_preferences (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END; $$;

-- ============================= IDENTITY =============================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 120),
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','instructor','admin')),
  preferred_language text NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en','si','ta')),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'studio' CHECK (theme IN ('studio','sepia','high-contrast')),
  font_size integer NOT NULL DEFAULT 16 CHECK (font_size BETWEEN 13 AND 24),
  audio_latency_hint_ms integer NOT NULL DEFAULT 128 CHECK (audio_latency_hint_ms BETWEEN 0 AND 1024),
  offline_downloads jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student','instructor','admin')),
  granted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE OR REPLACE FUNCTION public.sonora_is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.sonora_protect_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.sonora_is_admin() THEN
    RAISE EXCEPTION 'Only administrators may change account roles';
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.sonora_updated_at();
CREATE TRIGGER trg_profiles_role BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.sonora_protect_role();
CREATE TRIGGER trg_prefs_updated BEFORE UPDATE ON public.user_preferences FOR EACH ROW EXECUTE FUNCTION public.sonora_updated_at();
CREATE TRIGGER trg_auth_new_user AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.sonora_handle_new_user();

-- ============================= COURSES =============================
CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL, title_si text, title_ta text,
  description_en text, description_si text, description_ta text,
  level integer NOT NULL CHECK (level BETWEEN 1 AND 12),
  access_level text NOT NULL DEFAULT 'public' CHECK (access_level IN ('public','paid','private')),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  level integer NOT NULL UNIQUE CHECK (level BETWEEN 1 AND 12),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL, title_si text, title_ta text,
  description_en text, description_si text, description_ta text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES public.course_modules(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL, title_si text, title_ta text,
  summary_en text, summary_si text, summary_ta text,
  duration_minutes integer NOT NULL DEFAULT 12 CHECK (duration_minutes > 0),
  access_level text NOT NULL DEFAULT 'public' CHECK (access_level IN ('public','paid','private')),
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_lessons_module ON public.lessons(module_id, sort_order);

CREATE TABLE public.lesson_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  language text NOT NULL CHECK (language IN ('en','si','ta')),
  title text NOT NULL,
  body_markdown text NOT NULL,
  technical_glossary jsonb NOT NULL DEFAULT '{}'::jsonb,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lesson_id, language)
);

CREATE TABLE public.lesson_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  snapshot jsonb NOT NULL,
  published_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lesson_id, version)
);

-- ============================= CONTENT =============================
CREATE TABLE public.textbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_en text NOT NULL, title_si text, title_ta text,
  level integer NOT NULL CHECK (level BETWEEN 1 AND 12),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.textbook_chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  textbook_id uuid NOT NULL REFERENCES public.textbooks(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta')),
  chapter_number integer NOT NULL CHECK (chapter_number > 0),
  title text NOT NULL,
  objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  formulas jsonb NOT NULL DEFAULT '[]'::jsonb,
  studio_examples jsonb NOT NULL DEFAULT '[]'::jsonb,
  audio_examples jsonb NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes jsonb NOT NULL DEFAULT '[]'::jsonb,
  experiments jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary text,
  reference_list jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (textbook_id, chapter_number, language)
);
CREATE INDEX idx_chapters_status ON public.textbook_chapters(status, language);

CREATE TABLE public.diagrams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES public.textbook_chapters(id) ON DELETE CASCADE,
  caption text NOT NULL, alt_text text, storage_path text NOT NULL,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta'))
);

CREATE TABLE public.lesson_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('pdf','svg','json','audio','link')),
  title text NOT NULL, storage_path text, url text,
  mime_type text, size_bytes integer CHECK (size_bytes IS NULL OR size_bytes >= 0),
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta'))
);

CREATE TABLE public.audio_examples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  title text NOT NULL, storage_path text NOT NULL,
  duration_seconds numeric(8,2) CHECK (duration_seconds > 0),
  waveform_peaks jsonb,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta'))
);

-- ============================= ASSESSMENTS =============================
CREATE TABLE public.quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  title text NOT NULL, passing_score integer NOT NULL DEFAULT 70 CHECK (passing_score BETWEEN 0 AND 100),
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  prompt text NOT NULL,
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta')),
  options jsonb NOT NULL CHECK (jsonb_typeof(options) = 'array'),
  correct_index integer NOT NULL CHECK (correct_index >= 0),
  explanation text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language text NOT NULL DEFAULT 'en',
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  total integer NOT NULL CHECK (total > 0),
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_attempts_user ON public.quiz_attempts(user_id, created_at DESC);

-- ============================= PROGRESS =============================
CREATE TABLE public.learning_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  percent integer NOT NULL DEFAULT 0 CHECK (percent BETWEEN 0 AND 100),
  completed boolean NOT NULL DEFAULT false,
  last_position text,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE TABLE public.bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  section_id text, note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id, section_id)
);

CREATE TABLE public.user_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  section_id text,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 10000),
  color text NOT NULL DEFAULT 'amber',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  title_en text NOT NULL, title_si text, title_ta text,
  description text, icon text, criteria jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  certificate_number text NOT NULL UNIQUE,
  issued_at timestamptz NOT NULL DEFAULT now()
);

-- ============================= AUDIO =============================
CREATE TABLE public.audio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audio_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.audio_projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL, storage_path text NOT NULL,
  mime_type text NOT NULL, size_bytes integer NOT NULL CHECK (size_bytes > 0),
  duration_seconds numeric(10,2),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audio_project_settings (
  project_id uuid PRIMARY KEY REFERENCES public.audio_projects(id) ON DELETE CASCADE,
  sample_rate integer NOT NULL DEFAULT 48000 CHECK (sample_rate IN (22050,44100,48000,96000)),
  bit_depth integer NOT NULL DEFAULT 24 CHECK (bit_depth IN (16,24,32)),
  buffer_size integer NOT NULL DEFAULT 256 CHECK (buffer_size IN (64,128,256,512,1024)),
  metronome_bpm integer NOT NULL DEFAULT 120 CHECK (metronome_bpm BETWEEN 30 AND 300),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================= AI =============================
CREATE TABLE public.tutor_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  language text NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.tutor_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.tutor_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant','system')),
  content text NOT NULL,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_messages_conversation ON public.tutor_messages(conversation_id, created_at);

CREATE TABLE public.tutor_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES public.tutor_messages(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================= ADMIN =============================
CREATE TABLE public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL, target_type text NOT NULL, target_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.content_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL, content_id uuid NOT NULL,
  version integer NOT NULL DEFAULT 1,
  published_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.platform_settings (
  key text PRIMARY KEY, value jsonb NOT NULL, description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================= ROW LEVEL SECURITY =============================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.textbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.textbook_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diagrams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_examples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_project_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- Identity
CREATE POLICY "profiles_read_own_or_admin" ON public.profiles FOR SELECT USING (id = auth.uid() OR public.sonora_is_admin());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_admin_all" ON public.profiles FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "prefs_owner" ON public.user_preferences FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "roles_read_own" ON public.user_roles FOR SELECT USING (user_id = auth.uid() OR public.sonora_is_admin());
CREATE POLICY "roles_admin" ON public.user_roles FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());

-- Public educational catalog (read-only for all; admins manage)
CREATE POLICY "courses_public" ON public.courses FOR SELECT USING (is_published AND access_level = 'public' OR public.sonora_is_admin());
CREATE POLICY "courses_admin" ON public.courses FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "modules_public" ON public.course_modules FOR SELECT USING (true);
CREATE POLICY "modules_admin" ON public.course_modules FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "lessons_public" ON public.lessons FOR SELECT USING (is_published AND access_level = 'public' OR public.sonora_is_admin());
CREATE POLICY "lessons_admin" ON public.lessons FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "translations_public" ON public.lesson_translations FOR SELECT USING (true);
CREATE POLICY "translations_admin" ON public.lesson_translations FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "versions_admin" ON public.lesson_versions FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "textbooks_public" ON public.textbooks FOR SELECT USING (is_published OR public.sonora_is_admin());
CREATE POLICY "textbooks_admin" ON public.textbooks FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "chapters_public" ON public.textbook_chapters FOR SELECT USING (status = 'published' OR public.sonora_is_admin());
CREATE POLICY "chapters_admin" ON public.textbook_chapters FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "diagrams_public" ON public.diagrams FOR SELECT USING (true);
CREATE POLICY "diagrams_admin" ON public.diagrams FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "resources_public" ON public.lesson_resources FOR SELECT USING (true);
CREATE POLICY "resources_admin" ON public.lesson_resources FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "audio_examples_public" ON public.audio_examples FOR SELECT USING (true);
CREATE POLICY "audio_examples_admin" ON public.audio_examples FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "quizzes_public" ON public.quizzes FOR SELECT USING (is_published OR public.sonora_is_admin());
CREATE POLICY "quizzes_admin" ON public.quizzes FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "questions_public" ON public.quiz_questions FOR SELECT USING (true);
CREATE POLICY "questions_admin" ON public.quiz_questions FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "achievements_public" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "achievements_admin" ON public.achievements FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());

-- Private student data
CREATE POLICY "attempts_owner" ON public.quiz_attempts FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "progress_owner" ON public.learning_progress FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "bookmarks_owner" ON public.bookmarks FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "notes_owner" ON public.user_notes FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "certificates_owner" ON public.certificates FOR SELECT USING (user_id = auth.uid() OR public.sonora_is_admin());
CREATE POLICY "certificates_admin" ON public.certificates FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "projects_owner" ON public.audio_projects FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "files_owner" ON public.audio_files FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "project_settings_owner" ON public.audio_project_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM public.audio_projects p WHERE p.id = project_id AND p.user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.audio_projects p WHERE p.id = project_id AND p.user_id = auth.uid())
);
CREATE POLICY "conversations_owner" ON public.tutor_conversations FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "messages_owner" ON public.tutor_messages FOR ALL USING (
  EXISTS (SELECT 1 FROM public.tutor_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.tutor_conversations c WHERE c.id = conversation_id AND c.user_id = auth.uid())
);
CREATE POLICY "feedback_owner" ON public.tutor_feedback FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Admin-only
CREATE POLICY "audit_admin" ON public.admin_audit_logs FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "publications_admin" ON public.content_publications FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());
CREATE POLICY "settings_admin" ON public.platform_settings FOR ALL USING (public.sonora_is_admin()) WITH CHECK (public.sonora_is_admin());

-- ============================= STORAGE =============================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('lesson-assets', 'lesson-assets', true, 52428800, ARRAY['image/png','image/jpeg','image/svg+xml','application/pdf','audio/mpeg','audio/wav','audio/ogg','application/json']),
  ('user-audio', 'user-audio', false, 52428800, ARRAY['audio/mpeg','audio/wav','audio/ogg','audio/webm','audio/flac'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "lesson_assets_read" ON storage.objects FOR SELECT USING (bucket_id = 'lesson-assets');
CREATE POLICY "lesson_assets_admin_write" ON storage.objects FOR ALL USING (bucket_id = 'lesson-assets' AND public.sonora_is_admin())
  WITH CHECK (bucket_id = 'lesson-assets' AND public.sonora_is_admin());
CREATE POLICY "user_audio_owner" ON storage.objects FOR ALL USING (
  bucket_id = 'user-audio' AND (storage.foldername(name))[1] = auth.uid()::text
) WITH CHECK (
  bucket_id = 'user-audio' AND (storage.foldername(name))[1] = auth.uid()::text
);
