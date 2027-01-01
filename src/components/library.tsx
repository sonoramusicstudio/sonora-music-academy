'use client';
import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock3, Search, SlidersHorizontal } from 'lucide-react';
import { CHAPTERS } from '@/lib/content/chapters';
import { CURRICULUM } from '@/lib/content/curriculum';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { Badge, Card, EmptyState, PageHeading, ProgressBar } from './ui';

export function Library() {
  const { state } = useSonora();
  const lang = state.language;
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  useEffect(() => {
    const module = new URLSearchParams(window.location.search).get('module');
    if (module) setModuleFilter(module);
  }, []);
  const modules = useMemo(() => CURRICULUM.filter((m) => CHAPTERS.some((c) => c.moduleLevel === m.level)), []);
  const chapters = useMemo(() => CHAPTERS.filter((chapter) => {
    if (moduleFilter !== 'all' && String(chapter.moduleLevel) !== moduleFilter) return false;
    if (!query.trim()) return true;
    const haystack = [chapter.title.en, chapter.title.si, chapter.title.ta, chapter.introduction, chapter.summary, ...chapter.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`)].join(' ').toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  }), [moduleFilter, query]);
  const completed = Object.values(state.progress).filter((p) => p.completed).length;

  return <div>
    <PageHeading eyebrow="Digital textbook engine" title={t(lang, 'library')} description="Original, structured lessons with diagrams, formulas, studio examples, audio demonstrations and knowledge checks. Read in any language; technical terms stay visible." action={<Link href={`/library/${CHAPTERS[0].slug}/`} className="gold-button"><BookOpen size={15} /> Start reading</Link>} />

    <Card className="mb-6 p-5"><div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end"><label><span className="label">{t(lang, 'search')} textbooks</span><div className="relative"><Search size={16} className="absolute left-3 top-3 text-muted" /><input className="input !pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pitch, EQ, LUFS, modes…" /></div></label><div className="flex items-center gap-3 text-xs muted"><span>{chapters.length} of {CHAPTERS.length} chapters</span><span>·</span><span>{completed} completed</span></div></div><div className="mt-5 flex flex-wrap gap-2"><button onClick={() => setModuleFilter('all')} className={`secondary-button !py-2 text-[11px] ${moduleFilter === 'all' ? '!border-amber/50 !text-gold' : ''}`}>All published</button>{modules.map((module) => <button key={module.level} onClick={() => setModuleFilter(String(module.level))} className={`secondary-button !py-2 text-[11px] ${moduleFilter === String(module.level) ? '!border-amber/50 !text-gold' : ''}`}>L{String(module.level).padStart(2, '0')} · {module.title[lang]}</button>)}</div></Card>

    {chapters.length === 0 ? <EmptyState title="No chapters found" description="Try a different search or choose another module. New original chapters are published progressively." action={<button className="secondary-button" onClick={() => { setQuery(''); setModuleFilter('all'); }}>Clear filters</button>} /> : <div className="grid gap-4 lg:grid-cols-2">{chapters.map((chapter) => { const module = CURRICULUM.find((m) => m.level === chapter.moduleLevel); const progress = state.progress[chapter.slug]?.percent ?? 0; return <Link key={chapter.slug} href={`/library/${chapter.slug}/`} className="panel group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-amber/40 hover:shadow-glow"><div className="flex items-start justify-between gap-3"><div><Badge tone="amber">Level {String(chapter.moduleLevel).padStart(2, '0')}</Badge><span className="ml-2 text-[11px] muted">{module?.title[lang]}</span></div><ArrowRight size={17} className="muted transition group-hover:translate-x-1 group-hover:text-gold" /></div><h2 className="display mt-5 text-2xl leading-tight text-white">{chapter.title[lang]}</h2><p className="mt-3 line-clamp-3 text-xs leading-6 muted">{chapter.introduction}</p><div className="mt-5 flex items-center gap-4 text-[11px] muted"><span className="flex items-center gap-1.5"><Clock3 size={13} />{chapter.readingMinutes} min</span><span>{chapter.sections.length} core sections</span><span>{chapter.quiz.length} quiz questions</span></div><div className="mt-6"><ProgressBar value={progress} label={progress >= 100 ? 'Completed' : progress > 0 ? 'Continue reading' : 'Not started'} /></div><div className="mt-5 flex items-center justify-between border-t border-line pt-4"><span className="text-[11px] font-bold text-gold">{progress > 0 && progress < 100 ? 'Continue chapter' : t(lang, 'readChapter')}</span><span className="font-mono text-[10px] muted">{chapter.slug}</span></div></Link>; })}</div>}

    <section className="mt-10"><div className="mb-5"><div className="eyebrow mb-2">Curriculum roadmap</div><h2 className="display text-2xl text-white">The complete learning path</h2><p className="mt-2 text-xs muted">Twelve modules are mapped. Published chapters are shown above; additional original chapters are being authored in smaller editorial batches.</p></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{CURRICULUM.map((module) => { const count = CHAPTERS.filter((c) => c.moduleLevel === module.level).length; return <div key={module.level} className="panel-flat p-4"><div className="flex items-center justify-between"><span className="font-mono text-[10px] text-amber">LEVEL {String(module.level).padStart(2, '0')}</span><Badge tone={count ? 'mint' : 'muted'}>{count ? `${count} live` : 'Mapping'}</Badge></div><h3 className="mt-3 text-sm font-semibold text-white">{module.title[lang]}</h3><p className="mt-2 line-clamp-2 text-[11px] leading-5 muted">{module.description[lang]}</p></div>; })}</div></section>

    <div className="mt-8 flex items-start gap-3 rounded-xl border border-line bg-panel p-4 text-[11px] leading-5 muted"><SlidersHorizontal size={16} className="mt-0.5 shrink-0 text-amber" /><span>Textbook content is original educational writing. Sinhala and Tamil interface labels and glossary terms preserve English technical terminology; localized long-form editorial review is tracked separately.</span></div>
  </div>;
}
