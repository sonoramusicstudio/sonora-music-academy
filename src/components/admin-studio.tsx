'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Database, FileText, LockKeyhole, Save, ShieldCheck, Users } from 'lucide-react';
import { useSonora } from '@/lib/progress-context';
import { getSupabase } from '@/lib/supabase';
import { Badge, Card, PageHeading } from './ui';

interface LessonRow { id: string; slug: string; title_en: string; summary_en: string | null; is_published: boolean; access_level: string }
interface AuditRow { id: string; action: string; target_type: string; target_id: string; created_at: string }

export function AdminStudio() {
  const { user } = useSonora();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [published, setPublished] = useState(false);
  const [access, setAccess] = useState('public');
  const [audits, setAudits] = useState<AuditRow[]>([]);
  const [counts, setCounts] = useState({ lessons: 0, chapters: 0, students: 0 });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const sb = getSupabase();
  const isAdmin = role === 'admin' || role === 'super_admin';

  useEffect(() => {
    let cancelled = false;
    async function loadRole() {
      if (!user || !sb) { setLoading(false); setRole(null); return; }
      setLoading(true); setError('');
      const { data, error: roleError } = await sb.from('user_roles').select('role').eq('user_id', user.id).maybeSingle();
      if (cancelled) return;
      if (roleError) setError(roleError.message);
      setRole(data?.role ?? null); setLoading(false);
    }
    void loadRole();
    return () => { cancelled = true; };
  }, [user, sb]);

  useEffect(() => {
    if (!isAdmin || !sb) return;
    let cancelled = false;
    async function loadAdminData() {
      const [lessonResult, chapterCount, profileCount, auditResult] = await Promise.all([
        sb!.from('lessons').select('id,slug,title_en,summary_en,is_published,access_level').order('sort_order'),
        sb!.from('textbook_chapters').select('id', { count: 'exact', head: true }),
        sb!.from('profiles').select('id', { count: 'exact', head: true }),
        sb!.from('admin_audit_logs').select('id,action,target_type,target_id,created_at').order('created_at', { ascending: false }).limit(8),
      ]);
      if (cancelled) return;
      if (lessonResult.error) setError(lessonResult.error.message);
      const rows = (lessonResult.data ?? []) as LessonRow[];
      setLessons(rows); if (rows[0]) selectLesson(rows[0]);
      setCounts({ lessons: rows.length, chapters: chapterCount.count ?? 0, students: profileCount.count ?? 0 });
      setAudits((auditResult.data ?? []) as AuditRow[]);
    }
    void loadAdminData();
    return () => { cancelled = true; };
  }, [isAdmin, sb]);

  function selectLesson(lesson: LessonRow) {
    setSelectedId(lesson.id); setTitle(lesson.title_en); setSummary(lesson.summary_en ?? ''); setPublished(lesson.is_published); setAccess(lesson.access_level);
  }
  const selected = lessons.find((l) => l.id === selectedId);

  const save = async () => {
    if (!selected || !sb || !user) return;
    setSaving(true); setError(''); setMessage('');
    const { error: updateError } = await sb.from('lessons').update({ title_en: title, summary_en: summary, is_published: published, access_level: access, updated_at: new Date().toISOString() }).eq('id', selected.id);
    if (updateError) { setError(updateError.message); setSaving(false); return; }
    const { error: auditError } = await sb.from('admin_audit_logs').insert({ actor_id: user.id, action: published ? 'lesson.published' : 'lesson.updated', target_type: 'lesson', target_id: selected.id, metadata: { slug: selected.slug } });
    if (auditError) setError(`Saved, but audit log failed: ${auditError.message}`); else setMessage('Lesson saved and audit event recorded.');
    setLessons((rows) => rows.map((row) => row.id === selected.id ? { ...row, title_en: title, is_published: published, access_level: access } : row));
    setSaving(false);
  };

  if (loading) return <div><PageHeading eyebrow="Admin Studio" title="Checking permissions…" description="Verifying your secure role with Supabase RLS." /><Card className="p-8 text-sm muted">Loading admin permissions…</Card></div>;
  if (!user) return <div><PageHeading eyebrow="Admin Studio" title="Secure content management" description="Admin Studio requires a signed-in account with a separate administrator role." /><Card className="flex flex-col items-center p-10 text-center"><LockKeyhole size={28} className="text-amber" /><h2 className="display mt-5 text-2xl text-white">Sign in to continue</h2><p className="mt-3 max-w-md text-xs leading-6 muted">Student and administrator permissions are separate. A frontend check alone is never treated as authorization.</p><Link href="/account/" className="gold-button mt-6">Go to account</Link></Card></div>;
  if (!isAdmin) return <div><PageHeading eyebrow="Admin Studio" title="Administrator access required" description="Your account is authenticated, but no administrator role is assigned." /><Card className="p-7"><div className="flex gap-4"><ShieldCheck size={25} className="shrink-0 text-coral" /><div><h2 className="display text-2xl text-white">Role not assigned</h2><p className="mt-3 text-xs leading-6 muted">Ask a platform owner to assign the <code>admin</code> role in <code>public.user_roles</code>. The role is checked by Postgres RLS on every protected operation.</p><div className="mt-5 rounded-xl border border-line bg-black/20 p-4 font-mono text-[11px] leading-6 text-gold">-- run only from a trusted Supabase SQL editor<br />INSERT INTO public.user_roles (user_id, role)<br />VALUES ('&lt;admin-user-uuid&gt;', 'admin');</div><p className="mt-4 text-[11px] muted">Do not grant yourself a role from the browser. Role changes should be performed by an existing owner and recorded in the audit log.</p></div></div>{error && <div className="mt-5 text-xs text-coral">{error}</div>}</Card></div>;

  return <div>
    <PageHeading eyebrow="Admin Studio · RLS protected" title="Content & publishing" description="Manage lesson metadata and publication state. Every protected write is authorized by Postgres and recorded in the audit log." action={<Badge tone="mint"><ShieldCheck size={12} />{role}</Badge>} />
    <div className="mb-6 grid gap-3 sm:grid-cols-3">{[{ label: 'Lessons', value: counts.lessons, icon: FileText }, { label: 'Textbook chapters', value: counts.chapters, icon: BookOpen }, { label: 'Profiles', value: counts.students, icon: Users }].map((stat) => <Card key={stat.label} className="p-4"><div className="flex items-center justify-between"><span className="text-[11px] muted">{stat.label}</span><stat.icon size={16} className="text-amber" /></div><div className="display mt-2 text-3xl text-white">{stat.value}</div></Card>)}</div>
    {error && <div className="mb-4 rounded-xl border border-coral/30 bg-coral/5 p-4 text-xs text-coral">{error}</div>}{message && <div className="mb-4 rounded-xl border border-mint/30 bg-mint/5 p-4 text-xs text-mint">{message}</div>}
    <div className="grid gap-6 xl:grid-cols-[300px_1fr]"><Card className="p-4"><div className="mb-3 flex items-center gap-2"><Database size={15} className="text-amber" /><span className="text-xs font-bold text-white">Lessons</span></div><div className="max-h-[520px] space-y-2 overflow-y-auto scrollbar-thin">{lessons.map((lesson) => <button key={lesson.id} onClick={() => selectLesson(lesson)} className={`w-full rounded-lg border p-3 text-left ${selectedId === lesson.id ? 'border-amber/50 bg-amber/10' : 'border-line hover:bg-white/[.03]'}`}><div className="text-xs font-semibold text-white">{lesson.title_en}</div><div className="mt-1 flex items-center justify-between text-[10px] muted"><span>{lesson.slug}</span><span className={lesson.is_published ? 'text-mint' : 'text-coral'}>{lesson.is_published ? 'Published' : 'Draft'}</span></div></button>)}{lessons.length === 0 && <p className="p-3 text-xs muted">No lessons are visible with your current role.</p>}</div></Card>
      <Card className="p-6">{selected ? <div><div className="mb-5 flex items-center justify-between"><div><div className="eyebrow mb-2">Lesson editor</div><h2 className="display text-2xl text-white">{selected.slug}</h2></div><Badge tone={published ? 'mint' : 'muted'}>{published ? 'Published' : 'Draft'}</Badge></div><div className="space-y-4"><label><span className="label">English title</span><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label><label><span className="label">English summary</span><textarea className="input min-h-28" value={summary} onChange={(e) => setSummary(e.currentTarget.value)} placeholder="A concise original summary for the lesson card" /></label><div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Access level</span><select className="input" value={access} onChange={(e) => setAccess(e.target.value)}><option value="public">Public</option><option value="paid">Paid / private</option><option value="students">Students only</option></select></label><label><span className="label">Publication state</span><select className="input" value={published ? 'published' : 'draft'} onChange={(e) => setPublished(e.target.value === 'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label></div><div className="rounded-xl border border-amber/20 bg-amber/[.05] p-4 text-[11px] leading-5 muted">Long-form chapter body editing and three-language editorial review are managed in the textbook content workflow. Paid/private lessons remain separate from public content.</div><button className="gold-button" onClick={() => void save()} disabled={saving || !title.trim()}><Save size={15} />{saving ? 'Saving…' : 'Save & audit'}</button></div></div> : <p className="text-sm muted">Select a lesson to edit.</p>}</Card></div>
    <Card className="mt-6 p-5"><div className="mb-4 flex items-center gap-2"><CheckCircle2 size={16} className="text-mint" /><h2 className="text-sm font-semibold text-white">Recent audit events</h2></div><div className="space-y-2">{audits.length ? audits.map((audit) => <div key={audit.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3 text-[11px]"><span className="font-mono text-gold">{audit.action}</span><span className="muted">{audit.target_type} · {audit.target_id.slice(0, 8)}</span><span className="muted">{new Date(audit.created_at).toLocaleString()}</span></div>) : <p className="text-xs muted">No audit events visible yet.</p>}</div></Card>
  </div>;
}
