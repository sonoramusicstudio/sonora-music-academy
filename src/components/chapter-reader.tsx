'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Bookmark, CheckCircle2, Download, Play, Square, Volume2, Plus,
  Trash2, List, Type, Moon, Sun, BookOpen, AlertTriangle, FlaskConical,
  FileText, GraduationCap, HelpCircle,
} from 'lucide-react';
import clsx from 'clsx';
import type { Chapter, ReadingTheme } from '@/lib/types';
import { t, UI } from '@/lib/i18n';
import { useSonora } from '@/lib/progress-context';
import { scoreQuiz } from '@/lib/content/chapters';
import { SonoraAudioEngine } from '@/lib/audio-engine';
import { Diagram } from './diagrams';
import { Badge, Eyebrow, Panel } from './ui';

export function ChapterReader({ chapter }: { chapter: Chapter }) {
  const { state, completeSection, toggleBookmark, addNote, removeNote, recordQuizScore, toggleOffline, visitChapter, setTheme, setFontScale } = useSonora();
  const locale = state.locale;
  const [noteDraft, setNoteDraft] = useState('');
  const [playingDemo, setPlayingDemo] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showToc, setShowToc] = useState(false);
  const engine = useMemo(() => typeof window !== 'undefined' ? new SonoraAudioEngine() : null, []);
  const prog = state.progress[chapter.slug];
  const offline = state.offlineChapters.includes(chapter.slug);
  const chapterNotes = state.notes.filter((n) => n.chapterSlug === chapter.slug);

  useEffect(() => { visitChapter(chapter.slug); }, [chapter.slug, visitChapter]);
  useEffect(() => () => { void engine?.dispose(); }, [engine]);

  const sections = chapter.sections;
  const completed = prog?.completedSections ?? [];
  const sectionIds = ['objectives', ...sections.map((s) => s.key), 'diagrams', 'formulas', 'studio', 'audio', 'mistakes', 'experiment', 'summary', 'exercises', 'quiz', 'references', 'glossary'];
  const isBookmarked = (key: string) => state.bookmarks.some((b) => b.chapterSlug === chapter.slug && b.sectionKey === key);

  const playDemo = async (id: string, kind: 'tone' | 'eq' | 'compression' | 'rhythm' | 'chord' | 'noise', freq: number, ms: number) => {
    if (!engine) return;
    if (playingDemo === id) { setPlayingDemo(null); await engine.stop(); return; }
    setPlayingDemo(id);
    try { await engine.playChapterDemo(kind, freq, ms); }
    finally { window.setTimeout(() => setPlayingDemo((cur) => cur === id ? null : cur), ms + 100); }
  };

  const quizResult = submitted ? scoreQuiz(chapter, chapter.quiz.map((q) => answers[q.id] ?? -1)) : null;

  return (
    <div className="space-y-6">
      <Link href="/library/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brass-300">
        <ArrowLeft size={14} /> {t(UI.nav.library, locale)}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Table of contents */}
        <aside className={clsx('lg:sticky lg:top-24 lg:block', showToc ? 'block' : 'hidden')}>
          <Panel className="p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brass-400"><List size={14} /> Contents</div>
            <nav className="max-h-[70vh] space-y-1 overflow-y-auto">
              {sectionIds.map((id) => {
                const label = (UI.sections as Record<string, unknown>)[id]
                  ? t((UI.sections as Record<string, { en: string; si: string; ta: string }>)[id], locale)
                  : id;
                return (
                  <a key={id} href={`#${id}`} onClick={() => setShowToc(false)}
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-ink-800 hover:text-white">
                    <span className="truncate">{label.split(' (')[0]}</span>
                    {completed.includes(id) && <CheckCircle2 size={12} className="shrink-0 text-signal-400" />}
                  </a>
                );
              })}
            </nav>
          </Panel>
        </aside>

        <div className="min-w-0 space-y-6">
          {/* Chapter header */}
          <Panel className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="brass">{chapter.moduleCode}</Badge>
              <Badge tone="muted">Chapter {chapter.number}</Badge>
              <Badge tone="signal" className="capitalize">{chapter.difficulty}</Badge>
              <span className="text-xs text-slate-500">{chapter.minutes} {t(UI.common.minutes, locale)}</span>
            </div>
            <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">{t(chapter.title, locale)}</h1>
            <p className="mt-2 text-sm text-slate-400">{t(chapter.subtitle, locale)}</p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-ink-750">
              <div className="h-full rounded-full bg-brass-400 transition-all" style={{ width: `${prog?.percent ?? 0}%` }} />
            </div>

            {/* Reader controls */}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink-700 pt-4">
              <button type="button" onClick={() => setShowToc((v) => !v)} className="btn-ghost !py-1.5 !text-xs lg:hidden"><List size={14} /> Contents</button>
              <button type="button" onClick={() => toggleBookmark(chapter.slug, 'top')}
                className={clsx('btn-ghost !py-1.5 !text-xs', isBookmarked('top') && '!border-brass-400/50 !text-brass-300')}>
                <Bookmark size={14} /> {t(UI.common.bookmark, locale)}
              </button>
              <button type="button" onClick={() => toggleOffline(chapter.slug)}
                className={clsx('btn-ghost !py-1.5 !text-xs', offline && '!border-signal-400/50 !text-signal-300')}>
                <Download size={14} /> {offline ? t(UI.common.offline, locale) : 'Offline'}
              </button>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className="btn-ghost !px-2 !py-1.5" title="Decrease font size" onClick={() => setFontScale(Math.max(80, state.fontScale - 10))}><Type size={13} />−</button>
                <span className="font-mono text-[11px] text-slate-400">{state.fontScale}%</span>
                <button type="button" className="btn-ghost !px-2 !py-1.5" title="Increase font size" onClick={() => setFontScale(Math.min(140, state.fontScale + 10))}><Type size={13} />+</button>
                <button type="button" className="btn-ghost !px-2 !py-1.5" title="Reading theme" onClick={() => setTheme(state.theme === 'midnight' ? 'paper' : state.theme === 'paper' ? 'sepia' : 'midnight' as ReadingTheme)}>
                  {state.theme === 'midnight' ? <Moon size={14} /> : <Sun size={14} />}
                </button>
              </div>
            </div>
          </Panel>

          {/* Reader body */}
          <article className={clsx('reader-surface rounded-2xl border border-ink-700 p-6 sm:p-9', `reader-${state.theme}`)}
            style={{ fontSize: `${state.fontScale}%` }}>
            <div className="space-y-9">
              {/* 1. Objectives */}
              <section id="objectives" className="scroll-mt-24">
                <Eyebrow className="!text-brass-500">{t(UI.sections.objectives, locale)}</Eyebrow>
                <ul className="mt-3 space-y-2 text-sm">
                  {chapter.objectives.map((o, i) => <li key={i} className="flex gap-2.5"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-signal-500" /> <span>{t(o, locale)}</span></li>)}
                </ul>
              </section>

              {/* 2-5. Core prose sections */}
              {sections.map((sec) => (
                <section key={sec.key} id={sec.key} className="scroll-mt-24 border-t reader-rule pt-7">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-bold">{t(sec.heading, locale)}</h2>
                    <button type="button" title="Mark section complete"
                      onClick={() => completeSection(chapter.slug, sec.key, sectionIds)}
                      className={clsx('rounded-lg p-1.5 transition-colors', completed.includes(sec.key) ? 'text-signal-500' : 'opacity-40 hover:opacity-100')}>
                      <CheckCircle2 size={18} />
                    </button>
                  </div>
                  <div className="mt-3 space-y-3 text-[0.95rem] leading-7">
                    {sec.paragraphs.map((p, i) => {
                      const text = t(p, locale);
                      const isSourceFallback = locale !== 'en' && text === p.en;
                      return (
                        <div key={i}>
                          <p>{text}</p>
                          {isSourceFallback && (
                            <span className="reader-subtle mt-1 inline-block text-[10px] italic">English source · Sinhala/Tamil editorial review pending; English technical terms preserved.</span>
                          )}
                        </div>
                      );
                    })}
                    {sec.bullets && <ul className="list-disc space-y-1.5 pl-6">{sec.bullets.map((b, i) => <li key={i}>{t(b, locale)}</li>)}</ul>}
                    {sec.callout && (
                      <div className="rounded-xl border-l-4 border-brass-500 bg-brass-400/10 px-4 py-3 text-sm font-medium">
                        {t(sec.callout, locale)}
                      </div>
                    )}
                  </div>
                </section>
              ))}

              {/* 6. Diagrams */}
              <section id="diagrams" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500">{t(UI.sections.diagrams, locale)}</Eyebrow>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {chapter.diagrams.map((d) => <Diagram key={d.id} spec={d} />)}
                </div>
              </section>

              {/* 7. Formulas */}
              <section id="formulas" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500">{t(UI.sections.formulas, locale)}</Eyebrow>
                <div className="mt-3 grid gap-3">
                  {chapter.formulas.map((f) => (
                    <div key={f.label} className="rounded-xl border reader-rule bg-black/5 p-4">
                      <div className="text-[11px] font-semibold uppercase tracking-wider reader-subtle">{f.label}</div>
                      <div className="mt-1.5 font-mono text-base font-bold">{f.expression}</div>
                      <div className="mt-1 text-xs reader-subtle">{f.note}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 8. Studio example */}
              <section id="studio" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500">{t(UI.sections.studio, locale)}</Eyebrow>
                <p className="mt-3 rounded-xl border-l-4 border-signal-500 bg-signal-400/10 px-4 py-3 text-sm leading-7">{t(chapter.studioExample, locale)}</p>
              </section>

              {/* 9. Audio demos */}
              <section id="audio" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500">{t(UI.sections.audio, locale)}</Eyebrow>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {chapter.audioDemos.map((d) => (
                    <div key={d.id} className="flex items-center gap-3 rounded-xl border reader-rule bg-black/5 p-3">
                      <button type="button" onClick={() => void playDemo(d.id, d.kind, d.frequency ?? 440, d.durationMs ?? 1600)}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brass-500 text-ink-950 hover:bg-brass-300" aria-label={`Play ${d.title.en}`}>
                        {playingDemo === d.id ? <Square size={14} /> : <Play size={16} />}
                      </button>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{t(d.title, locale)}</div>
                        <div className="truncate text-xs reader-subtle">{d.description}</div>
                      </div>
                      <Volume2 size={14} className="ml-auto shrink-0 reader-subtle" />
                    </div>
                  ))}
                </div>
              </section>

              {/* 10. Common mistakes */}
              <section id="mistakes" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><AlertTriangle size={13} /> {t(UI.sections.mistakes, locale)}</Eyebrow>
                <ul className="mt-3 list-disc space-y-2 pl-6 text-sm">{chapter.commonMistakes.map((m, i) => <li key={i}>{t(m, locale)}</li>)}</ul>
              </section>

              {/* 11. Experiment */}
              <section id="experiment" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><FlaskConical size={13} /> {t(UI.sections.experiment, locale)}</Eyebrow>
                <p className="mt-3 text-sm leading-7">{t(chapter.experiment, locale)}</p>
                <Link href="/lab/" className="mt-3 inline-flex items-center gap-2 rounded-lg bg-signal-500 px-3 py-1.5 text-xs font-bold text-ink-950 hover:bg-signal-400">Open Audio Lab →</Link>
              </section>

              {/* 12. Summary */}
              <section id="summary" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500">{t(UI.sections.summary, locale)}</Eyebrow>
                <ul className="mt-3 space-y-2 text-sm">{chapter.summary.map((s, i) => <li key={i} className="flex gap-2"><span className="text-signal-500">✓</span> {t(s, locale)}</li>)}</ul>
              </section>

              {/* 13. Exercises */}
              <section id="exercises" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><FileText size={13} /> {t(UI.sections.exercises, locale)}</Eyebrow>
                <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm">{chapter.exercises.map((e, i) => <li key={i}>{t(e, locale)}</li>)}</ol>
              </section>

              {/* 14. Quiz */}
              <section id="quiz" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><HelpCircle size={13} /> {t(UI.sections.quiz, locale)}</Eyebrow>
                <div className="mt-4 space-y-5">
                  {chapter.quiz.map((q, qi) => (
                    <div key={q.id} className="rounded-xl border reader-rule bg-black/5 p-4">
                      <div className="text-sm font-semibold">{qi + 1}. {t(q.prompt, locale)}</div>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oi) => {
                          const selected = answers[q.id] === oi;
                          const correct = submitted && oi === q.correct;
                          const wrong = submitted && selected && oi !== q.correct;
                          return (
                            <button key={oi} type="button" onClick={() => !submitted && setAnswers((a) => ({ ...a, [q.id]: oi }))}
                              className={clsx('rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                                correct ? 'border-signal-500 bg-signal-400/20 font-bold'
                                  : wrong ? 'border-coral bg-coral/15'
                                  : selected ? 'border-brass-500 bg-brass-400/15 font-semibold'
                                  : 'reader-rule hover:border-brass-500/50')}>
                              {t(opt, locale)}
                            </button>
                          );
                        })}
                      </div>
                      {submitted && <p className="mt-2 text-xs reader-subtle">{t(q.explanation, locale)}</p>}
                    </div>
                  ))}
                  {!submitted ? (
                    <button type="button" onClick={() => {
                      setSubmitted(true);
                      const r = scoreQuiz(chapter, chapter.quiz.map((q) => answers[q.id] ?? -1));
                      recordQuizScore(chapter.slug, r.score, r.total);
                      completeSection(chapter.slug, 'quiz', sectionIds);
                    }} className="btn-primary !text-sm">Check answers</button>
                  ) : (
                    <div className="rounded-xl border border-brass-500/40 bg-brass-400/10 px-4 py-3 text-sm font-semibold">
                      Score: {quizResult?.score} / {quizResult?.total} ({Math.round(((quizResult?.score ?? 0) / Math.max(1, quizResult?.total ?? 1)) * 100)}%)
                    </div>
                  )}
                </div>
              </section>

              {/* 15. References & glossary */}
              <section id="references" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><BookOpen size={13} /> {t(UI.sections.references, locale)}</Eyebrow>
                <ul className="mt-3 list-disc space-y-1.5 pl-6 text-xs reader-subtle">{chapter.references.map((r, i) => <li key={i}>{r}</li>)}</ul>
              </section>

              <section id="glossary" className="scroll-mt-24 border-t reader-rule pt-7">
                <Eyebrow className="!text-brass-500 flex items-center gap-1.5"><GraduationCap size={13} /> {t(UI.sections.glossary, locale)}</Eyebrow>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {chapter.glossary.map((g) => (
                    <div key={g.term} className="rounded-lg border reader-rule bg-black/5 p-3">
                      <div className="text-xs font-bold">{locale === 'si' ? g.si : locale === 'ta' ? g.ta : g.term}</div>
                      <div className="mt-0.5 text-[11px] reader-subtle">{g.definition}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </article>

          {/* Personal notes */}
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Plus size={16} className="text-brass-400" /> {t(UI.common.notes, locale)}</h3>
            <div className="mt-3 flex gap-2">
              <input className="input" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Write a study note for this chapter…" onKeyDown={(e) => {
                if (e.key === 'Enter' && noteDraft.trim()) {
                  addNote(chapter.slug, 'chapter', noteDraft); setNoteDraft('');
                }
              }} />
              <button type="button" className="btn-primary shrink-0" onClick={() => { if (noteDraft.trim()) { addNote(chapter.slug, 'chapter', noteDraft); setNoteDraft(''); } }}>Save</button>
            </div>
            <div className="mt-3 space-y-2">
              {chapterNotes.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-3 rounded-lg border border-ink-700 bg-ink-900/60 px-3 py-2 text-xs text-slate-300">
                  <span>{n.content}</span>
                  <button type="button" onClick={() => removeNote(n.id)} aria-label="Delete note" className="text-slate-500 hover:text-coral"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
