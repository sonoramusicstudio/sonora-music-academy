'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight, BookOpen, Headphones, Piano, Sparkles, Flame, Bookmark, CheckCircle2,
  Sliders, MonitorSpeaker, Bot, Shield,
} from 'lucide-react';
import { useSonora } from '@/lib/progress-context';
import { CHAPTERS } from '@/lib/content/chapters';
import { CURRICULUM } from '@/lib/content/curriculum';
import { overallProgress } from '@/lib/storage';
import { t, UI } from '@/lib/i18n';
import { Badge, Eyebrow, Heading, Panel, ProgressRing } from './ui';
import type { Locale } from '@/lib/types';

export function Dashboard() {
  const { state, userEmail } = useSonora();
  const locale = state.locale;
  const total = CHAPTERS.length;
  const overall = overallProgress(state, total);
  const completed = Object.values(state.progress).filter((p) => p.status === 'completed').length;
  const inProgress = Object.values(state.progress).filter((p) => p.status === 'in_progress');
  const recent = state.lastVisited.map((slug) => CHAPTERS.find((c) => c.slug === slug)).filter(Boolean).slice(0, 3);
  const nextChapter = inProgress[0]
    ? CHAPTERS.find((c) => c.slug === inProgress[0].chapterSlug)
    : CHAPTERS.find((c) => !state.progress[c.slug]) ?? CHAPTERS[0];
  const bookmarks = state.bookmarks.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-brass-400/25 bg-gradient-to-br from-ink-850 via-ink-900 to-ink-950 p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brass-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>SONORA · Music &amp; Audio Engineering Academy</Eyebrow>
            <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">
              {t(UI.tagline, locale)}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {locale === 'si'
                ? 'සාමාන්‍ය වීඩියෝ පාඨමාලාවක් නොවෙයි — සංගීත සිද්ධාන්තය, සංයෝජනය, පටිගත කිරීම, මික්සිං සහ මාස්ටරිං සියල්ල එකම පාඨපොත් පරිසර පද්ධතියකින් සහ සජීවී Audio Lab එකකින් ඉගෙන ගන්න.'
                : locale === 'ta'
                ? 'வீடியோப் பாடமல்ல — இசைக் கோட்பாடு, பதிவு, மிக்சிங், மாஸ்டரிங் அனைத்தையும் பாடப்புத்தகங்களும் நேரடி Audio Lab-ம் மூலம் கற்றுக்கொள்ளுங்கள்.'
                : 'A textbook-first academy with original structured chapters, interactive Web Audio experiments, music theory tools and a grounded AI tutor — in Sinhala, English and Tamil.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={nextChapter ? `/library/${nextChapter.slug}/` : '/library/'} className="btn-primary">
                {t(UI.common.continue, locale)} <ArrowRight size={16} />
              </Link>
              <Link href="/lab/" className="btn-ghost"><Sliders size={16} /> Audio Lab</Link>
            </div>
          </div>
          <div className="flex items-center gap-5 rounded-2xl border border-ink-700 bg-ink-900/70 px-6 py-5">
            <ProgressRing percent={overall} size={92} />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Academy progress</div>
              <div className="mt-1 text-2xl font-bold text-white">{completed} <span className="text-sm font-normal text-slate-400">/ {total} chapters</span></div>
              <div className="mt-1 text-xs text-brass-300">{userEmail ? `Synced · ${userEmail}` : 'Local learning mode'}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Continue learning */}
        <Panel className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <Heading title={t(UI.common.continue, locale)} />
            <Link href="/library/" className="text-xs font-semibold text-brass-300 hover:underline">View all →</Link>
          </div>
          {nextChapter && (
            <Link href={`/library/${nextChapter.slug}/`} className="panel-hover block rounded-xl border border-ink-700 bg-ink-900/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="brass">{nextChapter.moduleCode}</Badge>
                    <span className="text-xs text-slate-500">Chapter {nextChapter.number} · {nextChapter.minutes} {t(UI.common.minutes, locale)}</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-white">{t(nextChapter.title, locale)}</h3>
                  <p className="mt-1 text-xs text-slate-400">{t(nextChapter.subtitle, locale)}</p>
                </div>
                <ArrowRight className="text-brass-400" size={20} />
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink-750">
                <div className="h-full rounded-full bg-brass-400" style={{ width: `${state.progress[nextChapter.slug]?.percent ?? 0}%` }} />
              </div>
            </Link>
          )}
          {recent.length > 0 && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {recent.map((ch) => ch && (
                <Link key={ch.slug} href={`/library/${ch.slug}/`} className="flex items-center justify-between rounded-lg border border-ink-700/70 bg-ink-900/50 px-3 py-2.5 text-xs text-slate-300 hover:border-brass-400/30">
                  <span className="truncate">{t(ch.title, locale)}</span>
                  <span className="ml-2 font-mono text-brass-300">{state.progress[ch.slug]?.percent ?? 0}%</span>
                </Link>
              ))}
            </div>
          )}
        </Panel>

        {/* Daily practice */}
        <Panel className="p-5">
          <Eyebrow>Daily practice</Eyebrow>
          <h2 className="mt-2 flex items-center gap-2 text-lg font-bold text-white"><Flame size={18} className="text-brass-400" /> {state.practiceGoalMinutes} min goal</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">Build ear, rhythm and signal-chain intuition with short focused sessions.</p>
          <div className="mt-4 space-y-2">
            <Link href="/theory/" className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/70 p-3 text-sm hover:border-signal-400/40">
              <Piano size={17} className="text-signal-400" /> Scale &amp; chord drill <ArrowRight size={14} className="ml-auto text-slate-500" />
            </Link>
            <Link href="/lab/" className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/70 p-3 text-sm hover:border-signal-400/40">
              <Headphones size={17} className="text-signal-400" /> Ear training <ArrowRight size={14} className="ml-auto text-slate-500" />
            </Link>
            <Link href="/tutor/" className="flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-900/70 p-3 text-sm hover:border-signal-400/40">
              <Sparkles size={17} className="text-signal-400" /> Ask the tutor <ArrowRight size={14} className="ml-auto text-slate-500" />
            </Link>
          </div>
        </Panel>
      </div>

      {/* Quick tools */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { href: '/library/', icon: BookOpen, label: 'Textbooks', tone: 'text-brass-400' },
          { href: '/theory/', icon: Piano, label: 'Theory Studio', tone: 'text-signal-400' },
          { href: '/lab/', icon: Sliders, label: 'Audio Lab', tone: 'text-signal-400' },
          { href: '/daw/', icon: MonitorSpeaker, label: 'DAW Academy', tone: 'text-brass-400' },
          { href: '/tutor/', icon: Bot, label: 'AI Tutor', tone: 'text-signal-400' },
          { href: '/admin/', icon: Shield, label: 'Admin Studio', tone: 'text-slate-300' },
        ].map(({ href, icon: Icon, label, tone }) => (
          <Link key={href} href={href} className="panel panel-hover flex flex-col items-center gap-2 p-4 text-center">
            <Icon size={22} className={tone} />
            <span className="text-xs font-semibold text-slate-200">{label}</span>
          </Link>
        ))}
      </div>

      {/* 12-module roadmap */}
      <div>
        <Heading title="12-Level Curriculum" subtitle="From music fundamentals to professional studio engineering" action={<Badge tone="signal">{CURRICULUM.length} modules</Badge>} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM.map((m) => {
            const moduleChapters = CHAPTERS.filter((c) => c.moduleCode === m.code);
            const done = moduleChapters.filter((c) => state.progress[c.slug]?.status === 'completed').length;
            return (
              <Panel key={m.code} className="p-4">
                <div className="flex items-start justify-between">
                  <Badge tone="brass">{m.code}</Badge>
                  <span className="text-[11px] text-slate-500">{done}/{moduleChapters.length} authored</span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-white">{t(m.title, locale)}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{t(m.summary, locale)}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-ink-750">
                  <div className="h-full bg-brass-400" style={{ width: `${moduleChapters.length ? (done / moduleChapters.length) * 100 : 0}%` }} />
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {m.topics.slice(0, 3).map((topic) => <span key={topic} className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] text-slate-400">{topic}</span>)}
                  {m.topics.length > 3 && <span className="text-[10px] text-slate-500">+{m.topics.length - 3}</span>}
                </div>
              </Panel>
            );
          })}
        </div>
      </div>

      {/* Bookmarks & achievements */}
      <div className="grid gap-6 md:grid-cols-2">
        <Panel className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><Bookmark size={16} className="text-brass-400" /> {t(UI.common.bookmark, locale)}s</h2>
          {bookmarks.length === 0 ? (
            <p className="text-xs text-slate-500">Bookmark a section while reading to find it here.</p>
          ) : (
            <div className="space-y-2">
              {bookmarks.map((b) => (
                <Link key={b.id} href={`/library/${b.chapterSlug}/#${b.sectionKey}`} className="block rounded-lg bg-ink-900/70 px-3 py-2 text-xs text-slate-300 hover:text-brass-300">
                  {t(CHAPTERS.find((c) => c.slug === b.chapterSlug)?.title ?? { en: b.chapterSlug, si: b.chapterSlug, ta: b.chapterSlug }, locale)} · <span className="text-slate-500">{b.sectionKey}</span>
                </Link>
              ))}
            </div>
          )}
        </Panel>
        <Panel className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><CheckCircle2 size={16} className="text-signal-400" /> Achievements</h2>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'First chapter', earned: completed >= 1 },
              { label: '5 chapters', earned: completed >= 5 },
              { label: 'Quiz scholar', earned: state.quizScores.length >= 1 },
            ].map((a) => (
              <div key={a.label} className={`rounded-xl border p-3 text-center ${a.earned ? 'border-brass-400/40 bg-brass-400/10 text-brass-300' : 'border-ink-700 bg-ink-900/50 text-slate-500'}`}>
                <CheckCircle2 size={18} className="mx-auto mb-1.5" />
                <div className="text-[11px] font-semibold">{a.label}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function LocalePill({ locale }: { locale: Locale }) {
  return <span className="rounded bg-ink-800 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">{locale}</span>;
}
