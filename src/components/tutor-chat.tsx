'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, User, Send, BookOpen, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { generateGroundedAnswer, type Citation } from '@/lib/tutor';
import { useSonora } from '@/lib/progress-context';
import { t, UI } from '@/lib/i18n';
import { Badge, Eyebrow, Panel } from './ui';

export function TutorChat() {
  const { state, setLocale, addTutorMessage } = useSonora();
  const locale = state.locale;
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const history = state.tutorHistory;

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [history.length]);

  const ask = () => {
    const q = input.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput('');
    window.setTimeout(() => {
      const answer = generateGroundedAnswer(q, locale);
      addTutorMessage({ id: `u${Date.now()}`, role: 'user', content: q, citations: [] });
      addTutorMessage({ id: `a${Date.now()}`, role: 'assistant', content: answer.content, citations: answer.citations.map(citeKey) });
      setBusy(false);
    }, 350);
  };

  const citeKey = (c: Citation) => `${c.chapterSlug}#${c.sectionKey}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>{t(UI.nav.tutor, locale)}</Eyebrow>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white">AI Music Tutor</h1>
          <p className="mt-1 text-xs text-slate-400">{t(UI.tutor.intro, locale)}</p>
        </div>
        <Badge tone="signal">100% local · no external keys</Badge>
      </div>

      <Panel className="flex h-[65vh] flex-col p-0">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
          {history.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brass-400/15"><Sparkles className="text-brass-400" size={22} /></div>
              <p className="mt-3 max-w-sm text-sm text-slate-400">{t(UI.tutor.placeholder, locale)}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {['Why is 44.1 kHz used for audio?', 'Explain compression attack and release', 'How are major scales built?', 'What causes room modes?'].map((s) => (
                  <button key={s} type="button" onClick={() => setInput(s)}
                    className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs text-slate-300 hover:border-brass-500/50 hover:text-brass-300">{s}</button>
                ))}
              </div>
            </div>
          )}
          {history.map((m) => (
            <div key={m.id} className={clsx('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
              <div className={clsx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', m.role === 'user' ? 'bg-ink-750 text-slate-300' : 'bg-brass-400/15 text-brass-400')}>
                {m.role === 'user' ? <User size={17} /> : <Bot size={17} />}
              </div>
              <div className={clsx('max-w-[85%] rounded-2xl px-4 py-3 text-sm',
                m.role === 'user' ? 'bg-ink-800 text-slate-200' : 'border border-ink-700 bg-ink-900/70 text-slate-200')}>
                {m.content.split('\n').map((line, i) => <p key={i} className={clsx(i === 0 ? 'font-semibold' : 'mt-1.5 font-normal leading-relaxed', i === 0 && m.role === 'assistant' && 'font-semibold')}>{line}</p>)}
                {m.role === 'assistant' && m.citations.length > 0 && (
                  <div className="mt-3 border-t border-ink-700 pt-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"><BookOpen size={11} /> {t(UI.tutor.source, locale)}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.citations.map((c) => {
                        const [slug, section] = c.split('#');
                        return (
                          <Link key={c} href={`/library/${slug}/`}
                            className="rounded-lg border border-brass-400/30 bg-brass-400/10 px-2 py-0.5 text-[10px] font-semibold text-brass-300 hover:bg-brass-400/20">
                            {section} →
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brass-400/15 text-brass-400"><Bot size={17} /></div>
              <div className="rounded-2xl border border-ink-700 bg-ink-900/70 px-4 py-3 text-sm text-slate-500">Searching the curriculum…</div>
            </div>
          )}
        </div>

        <div className="border-t border-ink-700 p-3">
          <div className="flex gap-2">
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)}
              placeholder={t(UI.tutor.placeholder, locale)}
              onKeyDown={(e) => e.key === 'Enter' && ask()} />
            <button type="button" className="btn-primary shrink-0" onClick={ask} disabled={busy || !input.trim()}><Send size={14} /></button>
          </div>
        </div>
      </Panel>

      <div className="flex items-center justify-between rounded-xl border border-ink-700 bg-ink-950/60 px-4 py-2.5 text-xs">
        <span className="text-slate-500">Language: <button type="button" onClick={() => setLocale(locale === 'en' ? 'si' : locale === 'si' ? 'ta' : 'en')} className="font-semibold text-brass-300 hover:underline">{locale.toUpperCase()} →</button></span>
        <span className="text-slate-600">{t(UI.tutor.intro, locale).split('.')[0]}.</span>
      </div>
    </div>
  );
}
