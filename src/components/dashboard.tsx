'use client';
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight, AudioLines, BookOpen, CheckCircle2, Clock3, Headphones, Piano,
  Play, Sparkles, SlidersHorizontal, TrendingUp, Workflow,
} from 'lucide-react';
import { CHAPTERS } from '@/lib/content/chapters';
import { CURRICULUM } from '@/lib/content/curriculum';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { Badge, Card, ProgressBar } from './ui';
import { BrandMark } from './brand-mark';

function HeroVisual() {
  return <div className="relative mt-8 overflow-hidden rounded-2xl border border-line bg-[#0c0e13] p-5 sm:mt-10 sm:p-6">
    <div className="grid-texture absolute inset-0 opacity-50" />
    <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
      <div className="flex-1">
        <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-mint"><span className="h-1.5 w-1.5 rounded-full bg-mint" /> Live learning environment</div>
        <div className="display text-2xl text-white sm:text-3xl">From first note to final mix.</div>
        <p className="mt-2 max-w-md text-xs leading-6 muted">Read the idea. Hear the change. Test it in the lab.</p>
        <div className="mt-5 flex flex-wrap gap-3"><Link href="/library/" className="gold-button"><BookOpen size={15} /> {t('en', 'startLearning')}</Link><Link href="/lab/" className="secondary-button"><SlidersHorizontal size={15} /> {t('en', 'openLab')}</Link></div>
      </div>
      <div className="w-full max-w-[330px] shrink-0">
        <svg viewBox="0 0 340 150" className="h-auto w-full" role="img" aria-label="SONORA audio waveform visualization">
          <defs><linearGradient id="wave" x1="0" x2="1"><stop offset="0" stopColor="#5CC8A0" /><stop offset=".5" stopColor="#F4C97A" /><stop offset="1" stopColor="#E8A84B" /></linearGradient></defs>
          <path d="M0 75 H340" stroke="#262A36" strokeWidth="1" />
          {[20, 40, 60, 80, 100, 120].map((y) => <path key={y} d={`M0 ${y} H340`} stroke="#1D222C" strokeWidth="1" />)}
          <path d="M0 75 C12 75 12 42 24 42 S36 108 48 108 S60 24 72 24 S84 128 96 128 S108 48 120 48 S132 98 144 98 S156 34 168 34 S180 116 192 116 S204 58 216 58 S228 92 240 92 S252 18 264 18 S276 122 288 122 S300 52 312 52 S324 88 340 88" fill="none" stroke="url(#wave)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M0 75 C20 75 20 60 40 60 S60 90 80 90 S100 52 120 52 S140 98 160 98 S180 62 200 62 S220 88 240 88 S260 44 280 44 S300 96 320 96 S330 75 340 75" fill="none" stroke="#5CC8A0" strokeOpacity=".35" strokeWidth="1.5" />
          <circle cx="264" cy="18" r="4" fill="#F4C97A" /><circle cx="72" cy="24" r="3" fill="#5CC8A0" />
        </svg>
        <div className="mt-2 flex items-center justify-between text-[10px] muted"><span>48 kHz · 24 bit</span><span className="text-mint">SIGNAL CLEAN</span></div>
      </div>
    </div>
  </div>;
}

export function Dashboard() {
  const { state } = useSonora();
  const lang = state.language;
  const completed = Object.values(state.progress).filter((p) => p.completed).length;
  const average = Object.keys(state.progress).length ? Math.round(Object.values(state.progress).reduce((sum, p) => sum + p.percent, 0) / Object.keys(state.progress).length) : 0;
  const next = CHAPTERS.find((c) => !state.progress[c.slug]?.completed) ?? CHAPTERS[0];
  const nextProgress = state.progress[next.slug]?.percent ?? 0;
  const featured = CHAPTERS.slice(0, 3);

  return <div>
    <section className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#171a22] via-[#101218] to-[#0b0d12] px-6 py-8 sm:px-9 sm:py-10">
      <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-amber/[.07] blur-3xl" />
      <div className="relative max-w-3xl">
        <div className="mb-5 flex items-center gap-3"><BrandMark className="h-11 w-11" /><span className="eyebrow">SONORA / Learning ecosystem</span></div>
        <h1 className="display text-[42px] font-semibold leading-[1.04] text-white sm:text-6xl">Understand sound.<br /><span className="text-gold">Create music.</span><br />Engineer excellence.</h1>
        <p className="mt-5 max-w-xl text-sm leading-7 muted">A textbook-first academy for music theory, production, recording, mixing and audio engineering — with interactive tools that make every concept audible.</p>
        <HeroVisual />
      </div>
    </section>

    <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: 'Curriculum', value: '12', note: 'modules mapped', icon: BookOpen, tone: 'text-gold' },
        { label: 'Published chapters', value: String(CHAPTERS.length), note: 'original textbook content', icon: CheckCircle2, tone: 'text-mint' },
        { label: 'Your progress', value: `${average}%`, note: `${completed} chapters complete`, icon: TrendingUp, tone: 'text-gold' },
        { label: 'Languages', value: '03', note: 'English · Sinhala · Tamil', icon: Headphones, tone: 'text-mint' },
      ].map((stat) => <Card key={stat.label} className="p-5"><div className="flex items-start justify-between"><div><div className="text-[11px] font-semibold uppercase tracking-[.12em] muted">{stat.label}</div><div className={`display mt-2 text-3xl ${stat.tone}`}>{stat.value}</div><div className="mt-1 text-[11px] muted">{stat.note}</div></div><stat.icon size={19} className={stat.tone} strokeWidth={1.5} /></div></Card>)}
    </section>

    <div className="mt-8 grid gap-6 xl:grid-cols-[1.45fr_1fr]">
      <section>
        <div className="mb-4 flex items-end justify-between"><div><div className="eyebrow mb-2">Your learning path</div><h2 className="display text-2xl text-white">{t(lang, 'continueLearning')}</h2></div><Link href="/library/" className="text-xs font-bold text-gold hover:text-white">View library →</Link></div>
        <Card className="overflow-hidden">
          <div className="grid sm:grid-cols-[1fr_180px]">
            <div className="p-6 sm:p-7">
              <div className="mb-3 flex flex-wrap items-center gap-2"><Badge tone="amber">MODULE {String(next.moduleLevel).padStart(2, '0')}</Badge><Badge>{next.readingMinutes} min read</Badge></div>
              <h3 className="display text-2xl leading-tight text-white">{next.title[lang]}</h3>
              <p className="mt-3 line-clamp-3 text-sm leading-6 muted">{next.introduction}</p>
              <div className="mt-6"><ProgressBar value={nextProgress} label="Chapter progress" /></div>
              <div className="mt-6 flex flex-wrap gap-3"><Link href={`/library/${next.slug}/`} className="gold-button"><Play size={14} /> {nextProgress ? 'Continue chapter' : t(lang, 'readChapter')}</Link><button className="secondary-button" onClick={() => window.location.assign(`/library/${next.slug}/#quiz`)}>{t(lang, 'quiz')}</button></div>
            </div>
            <div className="grid-texture flex items-center justify-center border-t border-line bg-black/20 p-6 sm:border-l sm:border-t-0"><div className="text-center"><div className="display text-6xl text-gold/80">{String(next.moduleLevel).padStart(2, '0')}</div><div className="mt-2 text-[10px] font-bold uppercase tracking-[.16em] muted">Next chapter</div></div></div>
          </div>
        </Card>
        <div className="mt-6"><div className="mb-4 flex items-end justify-between"><h2 className="display text-2xl text-white">{t(lang, 'recommended')}</h2><span className="text-[11px] muted">Start with the fundamentals</span></div><div className="grid gap-3 md:grid-cols-3">{featured.map((chapter, i) => <Link key={chapter.slug} href={`/library/${chapter.slug}/`} className="panel-flat group p-4 transition hover:border-amber/40 hover:bg-elevated"><div className="mb-5 flex items-center justify-between"><span className="font-mono text-xs text-amber">0{i + 1}</span><ArrowRight size={15} className="muted transition group-hover:translate-x-1 group-hover:text-gold" /></div><h3 className="text-sm font-semibold leading-5 text-white">{chapter.title[lang]}</h3><div className="mt-3 flex items-center gap-1.5 text-[10px] muted"><Clock3 size={12} />{chapter.readingMinutes} min</div></Link>)}</div></div>
      </section>

      <aside className="space-y-5">
        <Card className="p-5"><div className="mb-4 flex items-center justify-between"><div className="eyebrow">Practice studio</div><Sparkles size={16} className="text-amber" /></div><h3 className="display text-xl text-white">Make the concept audible.</h3><p className="mt-2 text-xs leading-6 muted">Explore scales on a virtual piano, shape an EQ curve, or hear compression in real time.</p><div className="mt-5 grid grid-cols-2 gap-3"><Link href="/theory/" className="panel-flat p-3 text-center transition hover:border-amber/40"><Piano size={20} className="mx-auto text-gold" /><span className="mt-2 block text-[11px] font-semibold">Theory Studio</span></Link><Link href="/lab/" className="panel-flat p-3 text-center transition hover:border-amber/40"><AudioLines size={20} className="mx-auto text-mint" /><span className="mt-2 block text-[11px] font-semibold">Audio Lab</span></Link></div></Card>
        <Card className="p-5"><div className="mb-4 flex items-center justify-between"><div className="eyebrow">Daily practice</div><span className="badge badge-mint">5 min</span></div><div className="flex gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mint/10 text-mint"><Headphones size={17} /></div><div><h4 className="text-sm font-semibold text-white">Interval recognition</h4><p className="mt-1 text-[11px] leading-5 muted">Play two notes. Name the distance between them.</p><Link href="/theory/#ear-training" className="mt-2 inline-block text-[11px] font-bold text-gold">Start exercise →</Link></div></div></Card>
        <Card className="p-5"><div className="mb-4 flex items-center justify-between"><div className="eyebrow">Your library</div><BookOpen size={16} className="text-amber" /></div>{state.bookmarks.length === 0 && state.notes.length === 0 ? <p className="text-xs leading-6 muted">Bookmark a section or add a personal note while reading. They will appear here.</p> : <div className="space-y-3">{state.bookmarks.slice(0, 2).map((b) => <Link key={`${b.chapterSlug}-${b.sectionId}`} href={`/library/${b.chapterSlug}/#${b.sectionId}`} className="block rounded-lg border border-line p-3 text-xs text-gold hover:border-amber/40">{CHAPTERS.find((c) => c.slug === b.chapterSlug)?.title[lang] ?? b.chapterSlug}<span className="mt-1 block text-[10px] muted">{b.sectionId}</span></Link>)}{state.notes.slice(0, 2).map((n) => <div key={n.id} className="rounded-lg border border-line p-3 text-xs text-white"><span className="mb-1 block text-[10px] text-mint">Personal note</span>{n.content.slice(0, 90)}{n.content.length > 90 ? '…' : ''}</div>)}</div>}</Card>
      </aside>
    </div>

    <section className="mt-10"><div className="mb-5 flex items-end justify-between"><div><div className="eyebrow mb-2">Complete curriculum</div><h2 className="display text-2xl text-white">Twelve levels. One craft.</h2></div><span className="text-[11px] muted">Curriculum mapped · chapters published progressively</span></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{CURRICULUM.map((module) => { const count = CHAPTERS.filter((c) => c.moduleLevel === module.level).length; return <Link key={module.level} href={count ? `/library/?module=${module.level}` : '/library/'} className="panel-flat group p-5 transition hover:border-amber/35 hover:bg-elevated"><div className="flex items-start justify-between"><span className="font-mono text-xs text-amber">LEVEL {String(module.level).padStart(2, '0')}</span><span className={`badge ${count ? 'badge-mint' : 'badge-muted'}`}>{count ? `${count} chapter${count === 1 ? '' : 's'}` : 'Mapped'}</span></div><h3 className="mt-4 text-sm font-semibold text-white">{module.title[lang]}</h3><p className="mt-2 line-clamp-2 text-[11px] leading-5 muted">{module.description[lang]}</p><div className="mt-4 flex items-center justify-between text-[10px] muted"><span>{module.lessonCount} lessons planned</span><ArrowRight size={13} className="transition group-hover:translate-x-1 group-hover:text-gold" /></div></Link>; })}</div></section>

    <section className="mt-10 grid gap-4 md:grid-cols-3"><Link href="/daw/" className="panel p-5 transition hover:border-amber/40"><Workflow size={21} className="text-gold" /><h3 className="mt-4 text-sm font-semibold text-white">DAW Academy</h3><p className="mt-2 text-xs leading-6 muted">Version-aware paths for Cubase 5, Studio One and Pro Tools.</p></Link><Link href="/tutor/" className="panel p-5 transition hover:border-amber/40"><Sparkles size={21} className="text-mint" /><h3 className="mt-4 text-sm font-semibold text-white">AI Music Tutor</h3><p className="mt-2 text-xs leading-6 muted">Grounded explanations and chapter citations, with server-side provider keys.</p></Link><Link href="/admin/" className="panel p-5 transition hover:border-amber/40"><BookOpen size={21} className="text-gold" /><h3 className="mt-4 text-sm font-semibold text-white">Admin Studio</h3><p className="mt-2 text-xs leading-6 muted">Manage curriculum, translations and publishing through secure roles.</p></Link></section>
  </div>;
}
