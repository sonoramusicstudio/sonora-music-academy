'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, Bookmark, Check, CheckCircle2, ChevronDown, Download,
  FileText, Flag, Headphones, Lightbulb, ListChecks, MessageSquarePlus, Play,
  Printer, Search, Square, StickyNote, Trash2, Volume2, X,
} from 'lucide-react';
import type { Chapter, Section } from '@/lib/types';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { playTone, downloadBlob, type ToneHandle } from '@/lib/audio-engine';
import { upsertNote } from '@/lib/supabase';
import { Badge, Card, ProgressBar } from './ui';

function Diagram({ section }: { section: Section }) {
  if (!section.diagram) return null;
  const type = section.diagram.type;
  return <figure className="my-6 overflow-hidden rounded-xl border border-line bg-[#0c0e13]">
    <div className="grid-texture flex h-36 items-center justify-center px-5">
      {type === 'wave' && <svg viewBox="0 0 600 130" className="w-full" aria-label="Audio wave diagram"><path d="M0 65H600" stroke="#303540" /><path d="M0 65 C25 65 25 15 50 15 S75 115 100 115 S125 25 150 25 S175 105 200 105 S225 45 250 45 S275 85 300 85 S325 5 350 5 S375 125 400 125 S425 35 450 35 S475 95 500 95 S525 65 550 65 S575 65 600 65" fill="none" stroke="#F4C97A" strokeWidth="2.5" /><path d="M0 65 C25 65 25 40 50 40 S75 90 100 90 S125 40 150 40 S175 90 200 90 S225 40 250 40 S275 90 300 90 S325 40 350 40 S375 90 400 90 S425 40 450 40 S475 90 500 90 S525 65 550 65 S575 65 600 65" fill="none" stroke="#5CC8A0" strokeOpacity=".6" strokeWidth="1.5" /></svg>}
      {type === 'spectrum' && <svg viewBox="0 0 600 130" className="w-full" aria-label="Harmonic spectrum diagram">{[35, 70, 105, 140, 175, 210, 245, 280, 315, 350, 385, 420, 455, 490, 525, 560].map((x, i) => <rect key={x} x={x} y={115 - (105 / (i + 1))} width="18" height={(105 / (i + 1))} rx="3" fill={i % 3 === 0 ? '#E8A84B' : '#5CC8A0'} opacity={.85 - i * .035} />)}<path d="M20 115H580" stroke="#30363f" /></svg>}
      {type === 'signal-chain' && <div className="flex w-full flex-wrap items-center justify-center gap-2 text-[10px] font-bold">{['SOURCE', 'FILTER', 'DYNAMICS', 'ANALYZER', 'OUTPUT'].map((label, i) => <React.Fragment key={label}><div className={`rounded-lg border px-3 py-3 ${i === 2 ? 'border-amber/50 bg-amber/10 text-gold' : 'border-line bg-panel text-white'}`}>{label}</div>{i < 4 && <ArrowRight size={14} className="text-muted" />}</React.Fragment>)}</div>}
      {type === 'keyboard' && <div className="flex w-full max-w-xl gap-1">{['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map((n, i) => <div key={n} className={`flex h-20 flex-1 items-end justify-center pb-2 text-[9px] ${[1, 3, 6, 8, 10].includes(i) ? 'rounded-b bg-[#05060a] text-muted' : 'rounded-b bg-[#e8e4da] text-black'}`}>{n}</div>)}</div>}
      {type === 'envelope' && <svg viewBox="0 0 600 130" className="w-full" aria-label="Envelope diagram"><path d="M30 110 L120 20 L300 65 L520 110" fill="none" stroke="#E8A84B" strokeWidth="3" /><path d="M30 110H570M30 110V10" stroke="#30363f" /><text x="35" y="125" fill="#8E95A8" fontSize="10">ATTACK</text><text x="290" y="125" fill="#8E95A8" fontSize="10">DECAY / SUSTAIN</text><text x="500" y="125" fill="#8E95A8" fontSize="10">RELEASE</text></svg>}
    </div>
    <figcaption className="border-t border-line px-4 py-3 text-[11px] leading-5 muted">{section.diagram.caption}</figcaption>
  </figure>;
}

function Quiz({ chapter, onScore }: { chapter: Chapter; onScore: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const score = chapter.quiz.reduce((sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0), 0);
  const submit = () => { setSubmitted(true); onScore(Math.round((score / chapter.quiz.length) * 100)); };
  return <div id="quiz" className="scroll-mt-28">
    <div className="mb-5 flex items-center gap-3"><div className="rounded-lg bg-amber/10 p-2 text-gold"><ListChecks size={19} /></div><div><div className="eyebrow">Knowledge check</div><h2 className="display mt-1 text-2xl text-white">Test your understanding</h2></div></div>
    <div className="space-y-5">{chapter.quiz.map((q, qi) => <Card key={q.id} className="p-5"><div className="mb-4 flex gap-3"><span className="font-mono text-xs text-amber">Q{qi + 1}</span><p className="text-sm font-semibold leading-6 text-white">{q.prompt}</p></div><div className="grid gap-2 sm:grid-cols-2">{q.options.map((option, oi) => { const selected = answers[q.id] === oi; const correct = submitted && oi === q.correctIndex; const wrong = submitted && selected && oi !== q.correctIndex; return <button key={option} disabled={submitted} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))} className={`rounded-lg border px-3 py-3 text-left text-xs transition ${correct ? 'border-mint/60 bg-mint/10 text-mint' : wrong ? 'border-coral/60 bg-coral/10 text-coral' : selected ? 'border-amber/60 bg-amber/10 text-gold' : 'border-line bg-black/20 muted hover:border-amber/30 hover:text-white'}`}>{option}</button>; })}</div>{submitted && <div className={`mt-4 rounded-lg border p-3 text-xs leading-5 ${answers[q.id] === q.correctIndex ? 'border-mint/30 bg-mint/5 text-mint' : 'border-coral/30 bg-coral/5 text-coral'}`}>{answers[q.id] === q.correctIndex ? 'Correct. ' : 'Not quite. '}{q.explanation}</div>}</Card>)}</div>
    <div className="mt-5 flex flex-wrap items-center gap-4">{!submitted ? <button className="gold-button" onClick={submit} disabled={Object.keys(answers).length < chapter.quiz.length}>Submit answers</button> : <button className="secondary-button" onClick={() => { setSubmitted(false); setAnswers({}); }}>Try again</button>}<span className="text-xs muted">{submitted ? `${score} / ${chapter.quiz.length} correct` : `${Object.keys(answers).length} / ${chapter.quiz.length} answered`}</span></div>
  </div>;
}

export function ChapterReader({ chapter }: { chapter: Chapter }) {
  const { state, user, updateProgress, toggleBookmark, addNote, deleteNote, highlightSection, toggleDownload, recordQuiz, setFontSize, setTheme } = useSonora();
  const lang = state.language;
  const [search, setSearch] = useState('');
  const [noteSection, setNoteSection] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [audioError, setAudioError] = useState('');
  const [playing, setPlaying] = useState<string | null>(null);
  const audioRef = useRef<ToneHandle | null>(null);
  const progressTimer = useRef<number | null>(null);
  const articleRef = useRef<HTMLElement>(null);
  const progress = state.progress[chapter.slug]?.percent ?? 0;
  const bookmarked = state.bookmarks.some((b) => b.chapterSlug === chapter.slug);
  const downloaded = state.offlineDownloads.includes(chapter.slug);
  const moduleTitle = useMemo(() => chapter.moduleLevel, [chapter.moduleLevel]);

  useEffect(() => () => { audioRef.current?.stop(); if (progressTimer.current) window.clearTimeout(progressTimer.current); }, []);
  useEffect(() => {
    const onScroll = () => {
      if (!articleRef.current) return;
      const rect = articleRef.current.getBoundingClientRect();
      const total = Math.max(1, articleRef.current.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(99, Math.round((-rect.top / total) * 100)));
      if (progressTimer.current) window.clearTimeout(progressTimer.current);
      progressTimer.current = window.setTimeout(() => updateProgress(chapter.slug, Math.max(next, progress >= 100 ? 100 : 0)), 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [chapter.slug, updateProgress, progress]);

  const sections = chapter.sections.filter((section) => !search.trim() || `${section.heading} ${section.paragraphs.join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  const play = async (id: string, frequency?: number, waveform?: OscillatorType) => {
    setAudioError('');
    try {
      audioRef.current?.stop();
      setPlaying(id);
      audioRef.current = await playTone(frequency ?? 440, 1.1, waveform ?? 'sine', 0.1);
      window.setTimeout(() => setPlaying(null), 1150);
    } catch (error) { setAudioError(error instanceof Error ? error.message : 'Audio could not be started.'); setPlaying(null); }
  };
  const exportChapter = () => {
    const markdown = `# ${chapter.title.en}\n\n${chapter.introduction}\n\n${chapter.sections.map((s) => `## ${s.heading}\n\n${s.paragraphs.join('\n\n')}`).join('\n\n')}\n\n## Summary\n\n${chapter.summary}\n\n## References\n\n${chapter.references.map((r) => `- ${r}`).join('\n')}\n`;
    downloadBlob(markdown, `sonora-${chapter.slug}.md`, 'text/markdown');
  };
  const submitNote = () => {
    if (!noteDraft.trim() || !noteSection) return;
    addNote(chapter.slug, noteSection, noteDraft);
    if (user) void upsertNote(chapter.slug, noteSection, noteDraft.trim());
    setNoteDraft(''); setNoteSection('');
  };

  return <div>
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3"><Link href="/library/" className="inline-flex items-center gap-2 text-xs font-semibold muted hover:text-gold"><ArrowLeft size={15} /> Textbook library</Link><div className="flex flex-wrap items-center gap-2"><Badge tone={lang === 'en' ? 'mint' : 'amber'}>{lang === 'en' ? 'English edition' : `${lang.toUpperCase()} interface · English technical body`}</Badge><button className="secondary-button !p-2" onClick={exportChapter} title="Download Markdown"><Download size={15} /></button><button className="secondary-button !p-2" onClick={() => window.print()} title="Print or save as PDF"><Printer size={15} /></button></div></div>

    <header className="mb-8 border-b border-line pb-8">
      <div className="mb-4 flex flex-wrap items-center gap-2"><Badge tone="amber">Module {String(moduleTitle).padStart(2, '0')}</Badge><Badge>Chapter {chapter.chapterNumber}</Badge><span className="text-[11px] muted">{chapter.readingMinutes} min read</span></div>
      <h1 className="display max-w-4xl text-4xl font-semibold leading-tight text-white sm:text-5xl">{chapter.title[lang]}</h1>
      <p className="mt-5 max-w-3xl text-sm leading-7 muted">{chapter.introduction}</p>
      <div className="mt-6"><ProgressBar value={progress} label={progress >= 100 ? 'Chapter complete' : 'Reading progress'} /></div>
      {lang !== 'en' && <div className="mt-5 rounded-xl border border-amber/25 bg-amber/[.06] p-4 text-xs leading-6 text-gold">Localized titles and glossary are provided. The detailed technical body remains in English until the localized editorial review is complete; English terms are preserved deliberately.</div>}
    </header>

    <div className="grid gap-8 xl:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="no-print xl:sticky xl:top-24 xl:h-fit">
        <div className="panel-flat p-4"><div className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] muted">On this page</div><nav className="flex max-h-[420px] flex-col gap-1 overflow-y-auto scrollbar-thin">{chapter.sections.map((section, i) => <a key={section.id} href={`#${section.id}`} className="rounded-lg px-2 py-2 text-[11px] leading-4 muted transition hover:bg-white/[.04] hover:text-gold"><span className="mr-2 font-mono text-[9px] text-amber">{String(i + 1).padStart(2, '0')}</span>{section.heading.replace(/^\d+\.\s*/, '')}</a>)}<a href="#quiz" className="rounded-lg px-2 py-2 text-[11px] text-gold hover:bg-white/[.04]">Knowledge check</a></nav></div>
        <div className="mt-4 grid grid-cols-2 gap-2"><button className="secondary-button !px-2 !py-2 text-[11px]" onClick={() => toggleBookmark(chapter.slug, 'chapter')}><Bookmark size={13} className={bookmarked ? 'fill-amber text-amber' : ''} />{bookmarked ? 'Bookmarked' : 'Bookmark'}</button><button className={`secondary-button !px-2 !py-2 text-[11px] ${downloaded ? '!border-mint/40 !text-mint' : ''}`} onClick={() => toggleDownload(chapter.slug)}><Download size={13} />{downloaded ? 'Saved' : 'Offline'}</button></div>
        <div className="panel-flat mt-4 p-4"><div className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] muted">Reading controls</div><label className="label">Font size · {state.fontSize}px</label><input aria-label="Font size" type="range" min="13" max="24" value={state.fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="range" /><div className="mt-4 flex gap-2"><button className="secondary-button flex-1 !px-2 !py-2 text-[10px]" onClick={() => setTheme(state.theme === 'sepia' ? 'studio' : 'sepia')}>Sepia</button><button className="secondary-button flex-1 !px-2 !py-2 text-[10px]" onClick={() => setTheme(state.theme === 'high-contrast' ? 'studio' : 'high-contrast')}>Contrast</button></div></div>
      </aside>

      <article ref={articleRef} className="chapter-body min-w-0" style={{ fontSize: state.fontSize }}>
        <div className="no-print mb-6 flex items-center gap-2"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-3 text-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} className="input !pl-9" placeholder="Search within this chapter…" aria-label="Search within chapter" />{search && <button onClick={() => setSearch('')} className="absolute right-3 top-3 text-muted hover:text-white" aria-label="Clear search"><X size={15} /></button>}</div></div>

        <section className="mb-10 rounded-2xl border border-amber/20 bg-amber/[.045] p-6"><div className="mb-4 flex items-center gap-2"><Lightbulb size={18} className="text-gold" /><h2 className="!m-0 !text-xl">{t(lang, 'objectives')}</h2></div><ul>{chapter.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></section>

        <section><h2>{t(lang, 'introduction')}</h2><p>{chapter.introduction}</p></section>
        {sections.length === 0 ? <div className="panel-flat p-6 text-sm muted">No sections match “{search}”.</div> : sections.map((section) => <section key={section.id} id={section.id} className="scroll-mt-28">
          <div className="flex items-start justify-between gap-3"><h2>{section.heading}</h2><button className="no-print mt-2 shrink-0 rounded-lg p-2 text-muted hover:bg-white/[.05] hover:text-gold" title="Bookmark this section" onClick={() => toggleBookmark(chapter.slug, section.id)}><Bookmark size={15} className={state.bookmarks.some((b) => b.chapterSlug === chapter.slug && b.sectionId === section.id) ? 'fill-amber text-amber' : ''} /></button></div>
          {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          <Diagram section={section} />
          <div className="no-print mb-8 flex flex-wrap gap-2"><button className="secondary-button !py-2 text-[11px]" onClick={() => highlightSection(chapter.slug, section.id)}><Flag size={13} /> Highlight section</button><button className="secondary-button !py-2 text-[11px]" onClick={() => { setNoteSection(section.id); document.getElementById('notes')?.scrollIntoView({ behavior: 'smooth' }); }}><MessageSquarePlus size={13} /> Add note</button></div>
        </section>)}

        <section><h2>{t(lang, 'formulas')}</h2><div className="my-5 grid gap-3">{chapter.formulas.map((formula) => <div key={formula.label} className="rounded-xl border border-line bg-black/20 p-4"><div className="mb-2 text-[11px] font-semibold uppercase tracking-[.1em] muted">{formula.label}</div><div className="formula break-words">{formula.expression}</div>{formula.note && <div className="mt-2 text-[11px] muted">{formula.note}</div>}</div>)}</div></section>

        <section><h2>{t(lang, 'studioExamples')}</h2><ul>{chapter.studioExamples.map((example) => <li key={example}>{example}</li>)}</ul></section>

        <section><div className="mb-4 flex items-center gap-2"><Headphones size={19} className="text-mint" /><h2 className="!m-0">{t(lang, 'audioDemos')}</h2></div><div className="my-5 grid gap-3 sm:grid-cols-2">{chapter.audioDemonstrations.map((demo, i) => <Card key={demo.title} className="p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="!m-0 !text-sm">{demo.title}</h3><p className="mt-2 !mb-0 text-xs leading-5 muted">{demo.description}</p></div><button className="secondary-button shrink-0 !p-2" onClick={() => void play(`demo-${i}`, demo.frequencyHz, demo.waveform)} aria-label={`Play ${demo.title}`}>{playing === `demo-${i}` ? <Square size={14} /> : <Play size={14} />}</button></div>{demo.frequencyHz && <div className="mt-3 font-mono text-[10px] text-mint">{demo.frequencyHz} Hz · {demo.waveform ?? 'sine'}</div>}</Card>)}</div>{audioError && <div className="rounded-lg border border-coral/30 bg-coral/5 p-3 text-xs text-coral">{audioError}</div>}<div className="mt-3 flex items-center gap-2 text-[11px] muted"><Volume2 size={13} /> Audio starts only after you press play. No audio is uploaded.</div></section>

        <section><h2>{t(lang, 'mistakes')}</h2><div className="my-5 space-y-3">{chapter.commonMistakes.map((mistake) => <div key={mistake} className="flex gap-3 rounded-xl border border-coral/20 bg-coral/[.04] p-4"><X size={16} className="mt-1 shrink-0 text-coral" /><p className="!mb-0 text-sm">{mistake}</p></div>)}</div></section>

        <section><h2>{t(lang, 'experiments')}</h2><ol>{chapter.practicalExperiments.map((experiment) => <li key={experiment}>{experiment}</li>)}</ol><Link href={chapter.moduleLevel === 9 ? '/lab/' : chapter.moduleLevel === 2 ? '/theory/' : '/lab/'} className="gold-button mt-3"><Play size={14} /> Open the related studio</Link></section>

        <section><h2>{t(lang, 'summary')}</h2><div className="my-5 rounded-2xl border border-mint/25 bg-mint/[.05] p-6"><p className="!mb-0 !text-base !leading-8 text-white">{chapter.summary}</p></div></section>

        <section><h2>{t(lang, 'exercises')}</h2><ol>{chapter.exercises.map((exercise) => <li key={exercise}>{exercise}</li>)}</ol></section>

        <section className="my-10"><Quiz chapter={chapter} onScore={(score) => recordQuiz(chapter.slug, score)} /></section>

        <section><h2>{t(lang, 'references')}</h2><ul className="text-xs">{chapter.references.map((reference) => <li key={reference}>{reference}</li>)}</ul><div className="mt-4 text-[11px] leading-5 muted">Original educational material. References are provided for further reading; no copyrighted textbook text is reproduced.</div></section>

        <section id="notes" className="no-print mt-12 scroll-mt-28 border-t border-line pt-8"><div className="mb-4 flex items-center gap-2"><StickyNote size={18} className="text-gold" /><h2 className="!m-0">{t(lang, 'notes')}</h2></div><div className="mb-5 grid gap-3 sm:grid-cols-[180px_1fr_auto]"><select className="input" value={noteSection} onChange={(e) => setNoteSection(e.target.value)} aria-label="Note section"><option value="">Choose a section</option>{chapter.sections.map((s) => <option key={s.id} value={s.id}>{s.heading}</option>)}</select><input className="input" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Write a personal note…" onKeyDown={(e) => { if (e.key === 'Enter') submitNote(); }} /><button className="gold-button" onClick={submitNote} disabled={!noteDraft.trim() || !noteSection}>Save note</button></div><div className="space-y-3">{state.notes.filter((n) => n.chapterSlug === chapter.slug).length === 0 ? <p className="text-xs muted">No notes for this chapter yet.</p> : state.notes.filter((n) => n.chapterSlug === chapter.slug).map((note) => <div key={note.id} className="rounded-xl border border-line bg-black/20 p-4"><div className="mb-2 flex items-center justify-between gap-3"><span className="text-[10px] font-bold uppercase tracking-[.1em] text-mint">{chapter.sections.find((s) => s.id === note.sectionId)?.heading ?? note.sectionId}</span><button className="text-muted hover:text-coral" onClick={() => deleteNote(note.id)} aria-label="Delete note"><Trash2 size={14} /></button></div><p className="!mb-0 text-sm">{note.content}</p></div>)}</div></section>

        <div className="no-print mt-10 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"><button className={`secondary-button ${progress >= 100 ? '!border-mint/40 !text-mint' : ''}`} onClick={() => updateProgress(chapter.slug, progress >= 100 ? 0 : 100)}>{progress >= 100 ? <CheckCircle2 size={16} /> : <Check size={16} />}{progress >= 100 ? t(lang, 'completed') : t(lang, 'complete')}</button><div className="flex gap-3">{chapter.slug !== CHAPTERS_NEXT(chapter.slug) && <Link href={`/library/${CHAPTERS_NEXT(chapter.slug)}/`} className="gold-button">Next chapter <ArrowRight size={15} /></Link>}<Link href="/library/" className="secondary-button"><ChevronDown size={15} /> All chapters</Link></div></div>
      </article>
    </div>
  </div>;
}

// Kept as a small pure helper so the reader remains easy to test.
function CHAPTERS_NEXT(slug: string): string {
  const order = ['pitch-frequency-octaves', 'notation-rhythm-basics', 'scales-modes-harmony', 'sound-waves-decibels', 'sampling-nyquist-bit-depth', 'eq-fundamentals', 'compression-dynamics', 'lufs-true-peak-mastering'];
  const index = order.indexOf(slug);
  return index >= 0 && index < order.length - 1 ? order[index + 1] : '';
}
