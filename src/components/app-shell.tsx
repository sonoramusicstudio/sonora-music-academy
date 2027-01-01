'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Piano, Sliders, MonitorSpeaker, Bot, Shield,
  UserCircle2, Search, Globe, Wifi, WifiOff, Menu, X, Headphones,
} from 'lucide-react';
import clsx from 'clsx';
import { BrandMark } from './brand-mark';
import { useSonora } from '@/lib/progress-context';
import { LOCALES, t, UI } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

const NAV = [
  { href: '/', key: 'dashboard' as const, icon: LayoutDashboard },
  { href: '/library', key: 'library' as const, icon: BookOpen },
  { href: '/theory', key: 'theory' as const, icon: Piano },
  { href: '/lab', key: 'lab' as const, icon: Sliders },
  { href: '/daw', key: 'daw' as const, icon: MonitorSpeaker },
  { href: '/tutor', key: 'tutor' as const, icon: Bot },
  { href: '/admin', key: 'admin' as const, icon: Shield },
  { href: '/account', key: 'account' as const, icon: UserCircle2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, setLocale, online } = useSonora();
  const locale = state.locale;
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState('');
  const [langOpen, setLangOpen] = useState(false);

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/library/?q=${encodeURIComponent(query.trim())}`);
      setDrawer(false);
    }
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-ink-700/70 bg-ink-900/80 px-4 py-6 lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <BrandMark size={40} />
          <div>
            <div className="text-lg font-black tracking-[0.22em] text-white">SONORA</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-400/90">Music &amp; Audio Academy</div>
          </div>
        </Link>

        <nav aria-label="Primary" className="flex-1 space-y-1">
          {NAV.map(({ href, key, icon: Icon }) => (
            <Link key={href} href={href}
              className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                isActive(href) ? 'bg-brass-400/12 text-brass-300 border border-brass-400/25' : 'text-slate-400 hover:bg-ink-800 hover:text-white border border-transparent')}>
              <Icon className="h-4.5 w-4.5 shrink-0" size={18} />
              <span>{t(UI.nav[key], locale)}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-6 rounded-xl border border-ink-700 bg-ink-850 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Headphones size={14} className="text-brass-400" /> SONORA V1.0
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Textbook-first learning · Web Audio Lab · Offline PWA
          </p>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-ink-700/70 bg-ink-950/85 backdrop-blur-lg">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
            <button type="button" className="rounded-lg p-2 text-slate-300 hover:bg-ink-800 lg:hidden" aria-label="Open navigation" onClick={() => setDrawer(true)}>
              <Menu size={20} />
            </button>
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <BrandMark size={30} />
              <span className="text-sm font-black tracking-[0.2em] text-white">SONORA</span>
            </Link>

            <form onSubmit={onSearch} className="relative ml-auto hidden max-w-sm flex-1 sm:block">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} className="input pl-9" placeholder={t(UI.common.search, locale)} aria-label={t(UI.common.search, locale)} />
            </form>

            <div className="ml-auto flex items-center gap-2 sm:ml-0">
              <span className={clsx('hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex',
                online ? 'border-signal-400/25 bg-signal-400/10 text-signal-300' : 'border-coral/30 bg-coral/10 text-coral')}>
                {online ? <Wifi size={12} /> : <WifiOff size={12} />}
                {online ? t(UI.common.online, locale) : 'Offline'}
              </span>

              <div className="relative">
                <button type="button" onClick={() => setLangOpen((v) => !v)} className="btn-ghost !px-2.5 !py-2" aria-label="Select language">
                  <Globe size={15} className="text-brass-400" />
                  <span className="text-xs font-bold">{LOCALES.find((l) => l.code === locale)?.short}</span>
                </button>
                {langOpen && (
                  <div className="absolute right-0 mt-2 w-36 overflow-hidden rounded-xl border border-ink-700 bg-ink-850 shadow-panel">
                    {LOCALES.map((l) => (
                      <button key={l.code} type="button" onClick={() => { setLocale(l.code as Locale); setLangOpen(false); }}
                        className={clsx('block w-full px-3.5 py-2.5 text-left text-sm hover:bg-ink-800', locale === l.code ? 'text-brass-300' : 'text-slate-300')}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:pb-10">
          {children}
        </main>

        <footer className="hidden border-t border-ink-700/60 px-6 py-4 text-xs text-slate-500 lg:block">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span>SONORA · {t(UI.tagline, locale)}</span>
            <span>Brand is a configurable project name · trademark &amp; domain clearance pending</span>
          </div>
        </footer>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label="Mobile navigation" className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-ink-700 bg-ink-900/95 backdrop-blur-lg lg:hidden">
        {[NAV[0], NAV[1], NAV[2], NAV[3], NAV[4]].map(({ href, key, icon: Icon }) => (
          <Link key={href} href={href} className={clsx('flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium', isActive(href) ? 'text-brass-300' : 'text-slate-500')}>
            <Icon size={19} />
            <span className="truncate max-w-[70px]">{t(UI.nav[key], locale).split(' ')[0]}</span>
          </Link>
        ))}
      </nav>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-72 border-r border-ink-700 bg-ink-900 p-5">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2.5"><BrandMark size={34} /><span className="font-black tracking-[0.2em] text-white">SONORA</span></div>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close navigation" className="p-2 text-slate-400"><X size={20} /></button>
            </div>
            <form onSubmit={onSearch} className="mb-4">
              <input value={query} onChange={(e) => setQuery(e.target.value)} className="input" placeholder={t(UI.common.search, locale)} />
            </form>
            <nav className="space-y-1">
              {NAV.map(({ href, key, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setDrawer(false)}
                  className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium', isActive(href) ? 'bg-brass-400/12 text-brass-300' : 'text-slate-400 hover:bg-ink-800')}>
                  <Icon size={18} /> {t(UI.nav[key], locale)}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
