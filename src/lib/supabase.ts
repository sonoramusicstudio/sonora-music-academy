import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

// Publishable credentials are designed for client bundles; never place a service-role key here.
const FALLBACK_URL = 'https://rdswljialmvwdfkwucvw.supabase.co';
const FALLBACK_PUBLISHABLE_KEY = 'sb_publishable_GT8N3_qYnIB5xb1Mzlcv5w_n0hV51Ne';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null = url && key ? createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
}) : null;

export type AuthUser = User;

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function signUp(email: string, password: string, displayName: string, locale: string) {
  if (!supabase) throw new Error('Supabase client is not configured.');
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: displayName, display_name: displayName, locale } },
  });
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error('Supabase client is not configured.');
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getUserRole(userId: string): Promise<'student' | 'instructor' | 'admin'> {
  if (!supabase) return 'student';
  const { data } = await supabase.from('user_roles').select('role').eq('user_id', userId);
  const roles = (data ?? []).map((r) => r.role);
  if (roles.includes('admin')) return 'admin';
  if (roles.includes('instructor')) return 'instructor';
  return 'student';
}

export async function pushProgressToCloud(
  userId: string,
  chapterSlug: string,
  record: { percent: number; status: string; lastSection: string; completedSections: string[] },
) {
  if (!supabase) return;
  const { data: chapter } = await supabase.from('textbook_chapters').select('id').eq('slug', chapterSlug).maybeSingle();
  if (!chapter?.id) return;
  await supabase.from('learning_progress').upsert({
    user_id: userId,
    chapter_id: chapter.id,
    percent: record.percent,
    status: record.status,
    last_section: record.lastSection,
    completed_sections: record.completedSections,
  }, { onConflict: 'user_id,chapter_id' });
}

export async function pullProgressFromCloud(userId: string) {
  if (!supabase) return [];
  const { data } = await supabase
    .from('learning_progress')
    .select('percent, status, last_section, completed_sections, textbook_chapters(slug)')
    .eq('user_id', userId);
  return (data ?? []).map((row) => ({
    slug: (row.textbook_chapters as unknown as { slug?: string } | null)?.slug ?? '',
    percent: Number(row.percent ?? 0),
    status: (row.status === 'completed' ? 'completed' : 'in_progress') as 'completed' | 'in_progress',
    lastSection: String(row.last_section ?? ''),
    completedSections: Array.isArray(row.completed_sections) ? row.completed_sections.map(String) : [],
  })).filter((r) => r.slug);
}

export async function logAdminAudit(action: string, targetType: string, targetId?: string, metadata: Record<string, unknown> = {}) {
  if (!supabase) return;
  const user = await getCurrentUser();
  if (!user) return;
  await supabase.from('admin_audit_logs').insert({
    actor_id: user.id, action, target_type: targetType,
    target_id: targetId ?? null, metadata,
  });
}
