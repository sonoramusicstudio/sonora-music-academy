'use client';

import React, { useState } from 'react';
import { Workflow, Layers, AudioLines, Download, AlertTriangle, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { DAW_PATHS } from '@/lib/content/curriculum';
import { useSonora } from '@/lib/progress-context';
import { t, UI } from '@/lib/i18n';
import { Badge, Eyebrow, Panel } from './ui';

export function DawAcademy() {
  const { state } = useSonora();
  const locale = state.locale;
  const [active, setActive] = useState<string>(DAW_PATHS[0].id);
  const path = DAW_PATHS.find((p) => p.id === active) ?? DAW_PATHS[0];
  const pathIsVersionSpecific = path.lessons.some((l) => l.versionSpecific);

  return (
    <div className="space-y-6">
      <div>
        <Eyebrow>{t(UI.nav.daw, locale)}</Eyebrow>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white">DAW Academy</h1>
        <p className="mt-1 text-xs text-slate-400">{t(UI.daw.intro, locale)}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {DAW_PATHS.map((p) => (
          <button key={p.id} type="button" onClick={() => setActive(p.id)}
            className={clsx('rounded-xl border px-4 py-2.5 text-left transition-colors',
              active === p.id ? 'border-brass-400 bg-brass-400/10' : 'border-ink-700 bg-ink-950/60 hover:border-brass-500/40')}>
            <div className="text-sm font-bold text-white">{p.name}</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">{p.version}</div>
          </button>
        ))}
      </div>

      <Panel className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Workflow size={18} className="text-brass-400" />
              <h2 className="text-xl font-bold text-white">{path.name}</h2>
              <Badge tone="muted">{path.version}</Badge>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{t(path.description, locale)}</p>
          </div>
          <Badge tone={pathIsVersionSpecific ? 'brass' : 'signal'}>
            {pathIsVersionSpecific ? 'Version-specific' : 'Concept-based'}
          </Badge>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-brass-500/30 bg-brass-400/5 p-3 text-xs text-slate-400">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-brass-400" />
          <span>{t(path.versionNote, locale)}</span>
        </div>

        <ol className="mt-6 space-y-3">
          {path.lessons.map((lesson, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl border border-ink-700 bg-ink-900/40 p-4 transition-colors hover:border-brass-500/40">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brass-500/20 font-mono text-xs font-bold text-brass-300">{i + 1}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">{lesson.title}</h3>
                  {lesson.versionSpecific ? <Badge tone="brass" className="!py-0 !text-[9px]">Cubase 5 only</Badge> : <Badge tone="signal" className="!py-0 !text-[9px]">Concept</Badge>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{lesson.notes}</p>
              </div>
              <ChevronRight size={16} className="mt-1 shrink-0 text-slate-600" />
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-ink-700 bg-ink-950/60 p-4 text-xs text-slate-400">
          <Layers size={14} className="text-brass-400" />
          <span>Apply these workflows directly in the <a href="/lab/" className="font-semibold text-brass-300 hover:underline">Audio Lab</a>: EQ, compression, limiting and metering behave the same in any DAW — only the routing and GUI differ.</span>
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-3">
        {DAW_PATHS.map((p) => (
          <Panel key={p.id} className="p-5">
            <div className="flex items-center gap-2">
              <AudioLines size={16} className="text-brass-400" />
              <h3 className="text-sm font-bold text-white">{p.name}</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{t(p.description, locale)}</p>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-brass-300">{p.lessons.length} lessons <ChevronRight size={12} /></div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
