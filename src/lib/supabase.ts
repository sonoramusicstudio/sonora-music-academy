import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { LESSON_IDS } from './content/ids';

// Public publishable key (RLS-protected). Service-role keys are NEVER used client-side.
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kjjdzpgjdxsxjoyspgiw.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_5ti9L7nOw-L4wqSPcE78jg_fC5XK98J';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (typeof window === 'undefined' || !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}

export async function getCurrentUser(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

export async function signUpWithEmail(email: string, password: string, displayName?: string) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase client unavailable');
  return sb.auth.signUp({ email, password, options: { data: { display_name: displayName } } });
}

export async function signInWithEmail(email: string, password: string) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase client unavailable');
  return sb.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
}

export async function upsertProgress(chapterSlug: string, percent: number, completed: boolean): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { data: { user } } = await sb.auth.getUser();
  const lessonId = LESSON_IDS[chapterSlug];
  if (!user || !lessonId) return false;
  const { error } = await sb.from('learning_progress').upsert(
    {
      user_id: user.id,
      lesson_id: lessonId,
      percent: Math.min(100, Math.max(0, Math.round(percent))),
      completed,
      completed_at: completed ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,lesson_id' },
  );
  return !error;
}

export async function pullProgress(): Promise<Record<string, { percent: number; completed: boolean; updatedAt?: string }> | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data, error } = await sb.from('learning_progress').select('lesson_id,percent,completed,updated_at');
  if (error || !data) return null;
  const reverse = Object.fromEntries(Object.entries(LESSON_IDS).map(([slug, id]) => [id, slug]));
  const out: Record<string, { percent: number; completed: boolean; updatedAt?: string }> = {};
  for (const row of data) {
    const slug = reverse[row.lesson_id];
    if (slug) out[slug] = { percent: row.percent, completed: row.completed, updatedAt: row.updated_at ?? undefined };
  }
  return out;
}

export async function upsertNote(chapterSlug: string, sectionId: string, content: string) {
  const sb = getSupabase();
  if (!sb) return false;
  const { data: { user } } = await sb.auth.getUser();
  const lessonId = LESSON_IDS[chapterSlug];
  if (!user || !lessonId) return false;
  const { error } = await sb.from('user_notes').insert({
    user_id: user.id, lesson_id: lessonId, section_id: sectionId, content,
  });
  return !error;
}
