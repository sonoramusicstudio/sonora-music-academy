'use client';

import React, { useState } from 'react';
import { ShieldCheck, Database, FileText, LogIn, Loader2, CheckCircle2, XCircle, BookOpen } from 'lucide-react';
import clsx from 'clsx';
import { CURRICULUM } from '@/lib/content/curriculum';
import { CHAPTERS } from '@/lib/content/chapters';
import { supabase, logAdminAudit, getUserRole } from '@/lib/supabase';
import { useSonora } from '@/lib/progress-context';
import { t, UI } from '@/lib/i18n';
import { Badge, Eyebrow, Panel } from './ui';

export function AdminStudio() {
  const { state, userEmail, role } = useSonora();
  const locale = state.locale;
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<null | { ok: boolean; message: string }>(null);
  const [audit, setAudit] = useState<{ action: string; targetType: string; createdAt: string }[]>([]);
  const [serverRole, setServerRole] = useState<'student' | 'instructor' | 'admin' | 'unknown'>('unknown');

  const isAdmin = role === 'admin' || role === 'instructor';

  const runSeed = async () => {
    setSeeding(true);
    setSeedResult(null);
    try {
      if (!supabase) throw new Error('Supabase client unavailable');
      await logAdminAudit('seed_curriculum', 'curriculum', undefined, { modules: CURRICULUM.length, chapters: CHAPTERS.length });

      // Upsert curriculum: courses → course_modules → textbooks → textbook_chapters
      for (const m of CURRICULUM) {
        await supabase.from('courses').upsert({ code: m.code, title: m.title.en, sort_order: CURRICULUM.findIndex((x) => x.code === m.code) + 1 });
        const { data: courseRow } = await supabase.from('courses').select('id').eq('code', m.code).single();
        if (courseRow) {
          await supabase.from('course_modules').upsert({ course_id: courseRow.id, code: m.code, title: m.title.en, summary: m.summary.en, sort_order: CURRICULUM.findIndex((x) => x.code === m.code) + 1 });
        }
        const { data: tbRow } = await supabase.from('textbooks').upsert({
          slug: `textbook-${m.code}`, title: `${m.code} — ${m.title.en}`, course_code: m.code,
        }).select('id, slug').single();
        if (tbRow) {
          for (const ch of CHAPTERS.filter((c) => c.moduleCode === m.code)) {
            await supabase.from('textbook_chapters').upsert({
              textbook_id: tbRow.id, slug: ch.slug, number: ch.number,
              title: ch.title.en, subtitle: ch.subtitle.en, difficulty: ch.difficulty, minutes: ch.minutes,
              content_json: { objectives: ch.objectives, sections: ch.sections, summary: ch.summary, quizzes: ch.quiz },
            }, { onConflict: 'slug' });
          }
        }
      }
      setSeedResult({ ok: true, message: `Seeded ${CURRICULUM.length} modules and ${CHAPTERS.length} chapters into Supabase.` });
      // refresh audit + role
      const { data: auditRows } = await supabase.from('admin_audit_logs').select('action, target_type, created_at').order('created_at', { ascending: false }).limit(10);
      if (auditRows) setAudit(auditRows.map((r) => ({ action: r.action, targetType: r.target_type, createdAt: r.created_at })));
      if (userEmail) setServerRole(await getUserRole(userEmail));
    } catch (err) {
      setSeedResult({ ok: false, message: `Seeding failed: ${(err as Error).message}. Ensure your account has the instructor/admin role (RLS enforced server-side).` });
    } finally {
      setSeeding(false);
    }
  };

  const loadAudit = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('admin_audit_logs').select('action, target_type, created_at').order('created_at', { ascending: false }).limit(10);
    if (data) setAudit(data.map((r) => ({ action: r.action, targetType: r.target_type, createdAt: r.created_at })));
  };

  return (
    <div className="space-y-6">
      <div>
        <Eyebrow>{t(UI.nav.admin, locale)}</Eyebrow>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Admin Studio</h1>
        <p className="mt-1 text-xs text-slate-400">{t(UI.admin.intro, locale)}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Panel className="p-4"><div className="text-[11px] uppercase tracking-wider text-slate-500">Modules</div><div className="mt-1 text-2xl font-black text-brass-300">{CURRICULUM.length}</div></Panel>
        <Panel className="p-4"><div className="text-[11px] uppercase tracking-wider text-slate-500">Chapters authored</div><div className="mt-1 text-2xl font-black text-signal-400">{CHAPTERS.length}</div></Panel>
        <Panel className="p-4"><div className="text-[11px] uppercase tracking-wider text-slate-500">Signed in as</div><div className="mt-1 truncate text-sm font-semibold text-slate-200">{userEmail ?? 'anonymous'}</div></Panel>
        <Panel className="p-4"><div className="text-[11px] uppercase tracking-wider text-slate-500">Server role (RLS)</div><div className="mt-1 text-sm font-bold capitalize text-slate-200">{serverRole}</div></Panel>
      </div>

      {!isAdmin && (
        <div className="flex items-start gap-2 rounded-xl border border-coral bg-coral/10 p-4 text-xs text-coral">
          <LogIn size={14} className="mt-0.5 shrink-0" />
          <span>This studio requires the instructor or admin role. Sign in with a provisioned account — role checks are enforced server-side via RLS, not by hiding buttons.</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Database size={15} className="text-brass-400" /> {t(UI.admin.seed, locale)}</h3>
          <p className="mt-2 text-xs text-slate-400">Writes the curriculum structure and authored chapters to the live Supabase tables (<code className="text-brass-400">courses</code>, <code className="text-brass-400">course_modules</code>, <code className="text-brass-400">textbooks</code>, <code className="text-brass-400">textbook_chapters</code>). Idempotent — safe to run repeatedly.</p>
          <button type="button" onClick={() => void runSeed()} disabled={seeding} className="btn-primary mt-4 !text-sm">
            {seeding ? <><Loader2 size={14} className="animate-spin" /> Seeding…</> : 'Seed curriculum to Supabase'}
          </button>
          {seedResult && (
            <div className={clsx('mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs',
              seedResult.ok ? 'border-signal-400/40 bg-signal-400/10 text-signal-300' : 'border-coral bg-coral/10 text-coral')}>
              {seedResult.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <XCircle size={14} className="mt-0.5 shrink-0" />}
              <span>{seedResult.message}</span>
            </div>
          )}
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><ShieldCheck size={15} className="text-brass-400" /> {t(UI.admin.audit, locale)}</h3>
            <button type="button" onClick={() => void loadAudit()} className="btn-ghost !py-1.5 !text-xs">Refresh</button>
          </div>
          <div className="mt-3 space-y-2">
            {audit.length === 0 ? (
              <p className="rounded-lg border border-dashed border-ink-700 p-4 text-center text-xs text-slate-500">No audit entries yet — run an admin action to log one.</p>
            ) : audit.map((a, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-ink-700 bg-ink-900/50 px-3 py-2 text-xs">
                <span className="font-mono font-semibold text-brass-300">{a.action}</span>
                <span className="text-slate-500">{a.targetType} · {new Date(a.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white"><BookOpen size={15} className="text-brass-400" /> Curriculum structure (authored locally)</h3>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {CURRICULUM.map((m) => {
            const chapterCount = CHAPTERS.filter((c) => c.moduleCode === m.code).length;
            return (
              <div key={m.code} className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/40 p-3">
                <Badge tone="brass">{m.code}</Badge>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-white">{t(m.title, locale)}</div>
                  <div className="text-[11px] text-slate-500">{chapterCount} authored chapters</div>
                </div>
                {chapterCount > 0 && <FileText size={14} className="text-signal-400" />}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
