'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { BookOpen, Download, Search, Clock, CheckCircle2, Filter } from 'lucide-react';
import clsx from 'clsx';
import { CHAPTERS, searchChapters } from '@/lib/content/chapters';
import { CURRICULUM } from '@/lib/content/curriculum';
import { useSonora } from '@/lib/progress-context';
import { t, UI } from '@/lib/i18n';
import { Badge, EmptyState, Eyebrow, Heading, Panel } from './ui';

export function Library() {
  const params = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const { state, toggleOffline } = useSonora();
  const locale = state.locale;
  const [query, setQuery] = useState(initialQuery);
  const [moduleFilter, setModuleFilter] = useState('ALL');

  const filtered = useMemo(() => {
    const searched = query ? searchChapters(query) : CHAPTERS;
    return moduleFilter === 'ALL' ? searched : searched.filter((c) => c.moduleCode === moduleFilter);
  }, [query, moduleFilter]);

  return (
    <div className="space-y-6">
      <Heading
        title={t(UI.nav.library, locale)}
        subtitle="Original, structured textbooks with objectives, formulas, diagrams, studio examples, audio demos, experiments and quizzes."
        action={<Badge tone="brass">{CHAPTERS.length} chapters · 12 modules</Badge>}
      />

      <Panel className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input className="input pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(UI.common.search, locale)} />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400"><Filter size={14} /> Module</div>
          <select className="input md:w-64" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
            <option value="ALL">All modules</option>
            {CURRICULUM.map((m) => <option key={m.code} value={m.code}>{m.code} · {t(m.title, locale)}</option>)}
          </select>
        </div>
      </Panel>

      {filtered.length === 0 ? (
        <EmptyState icon={<BookOpen size={22} />} title="No chapters found" description="Try another search term or module filter." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((ch) => {
            const prog = state.progress[ch.slug];
            const offline = state.offlineChapters.includes(ch.slug);
            return (
              <Panel key={ch.slug} className="panel-hover flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="brass">{ch.moduleCode}</Badge>
                    <Badge tone="muted">Ch {ch.number}</Badge>
                  </div>
                  {prog?.status === 'completed' ? <CheckCircle2 size={17} className="text-signal-400" /> : <span className="font-mono text-xs text-slate-500">{prog?.percent ?? 0}%</span>}
                </div>
                <Link href={`/library/${ch.slug}/`} className="mt-3 block">
                  <h3 className="text-base font-bold text-white hover:text-brass-300">{t(ch.title, locale)}</h3>
                  <p className="mt-1 text-xs text-slate-400">{t(ch.subtitle, locale)}</p>
                </Link>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1"><Clock size={12} /> {ch.minutes} {t(UI.common.minutes, locale)}</span>
                  <span className="capitalize">{ch.difficulty}</span>
                  <span>{ch.quiz.length} quiz Qs</span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink-750">
                  <div className={clsx('h-full rounded-full', prog?.status === 'completed' ? 'bg-signal-400' : 'bg-brass-400')} style={{ width: `${prog?.percent ?? 0}%` }} />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-ink-700/70 pt-3">
                  <Link href={`/library/${ch.slug}/`} className="text-xs font-semibold text-brass-300 hover:underline">{t(UI.common.start, locale)} →</Link>
                  <button type="button" onClick={() => toggleOffline(ch.slug)}
                    className={clsx('flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-medium', offline ? 'border-signal-400/35 bg-signal-400/10 text-signal-300' : 'border-ink-700 text-slate-400 hover:text-slate-200')}
                    title="Cache this chapter for offline reading">
                    <Download size={11} /> {offline ? t(UI.common.offline, locale) : 'Save offline'}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <Panel className="p-5">
        <Eyebrow>Curriculum map</Eyebrow>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          All 12 modules and DAW paths (Cubase 5 version-specific, Studio One, Pro Tools) are mapped in the curriculum.
          Chapters marked above are authored and ready to read; additional chapters follow the same 15-part textbook standard.
          Sinhala and Tamil titles, objectives, summaries, quizzes and technical glossaries are provided alongside English source prose.
        </p>
      </Panel>
    </div>
  );
}
