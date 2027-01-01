'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AudioLines, BookOpen, Bot, ChevronRight, Globe2, LayoutDashboard, Menu,
  Piano, Shield, SlidersHorizontal, Wifi, WifiOff, Workflow, X,
} from 'lucide-react';
import { useSonora } from '@/lib/progress-context';
import { LANGUAGES, t } from '@/lib/i18n';

const NAV = [
  { href: '/', key: 'dashboard', icon: LayoutDashboard },
  { href: '/library/', key: 'library', icon: BookOpen },
  { href: '/theory/', key: 'theory', icon: Piano },
  { href: '/lab/', key: 'lab', icon: SlidersHorizontal },
  { href: '/daw/', key: 'daw', icon: Workflow },
  { href: '/tutor/', key: 'tutor', icon: Bot },
  { href: '/admin/', key: 'admin', icon: Shield },
] as const;

function Logo() {
  return <Link href="/" className="group flex items-center gap-3" aria-label="SONORA home">
    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-amber/40 bg-amber/10 text-gold shadow-glow">
      <AudioLines size={20} strokeWidth={1.7} />
      <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-mint" />
    </span>
    <span><span className="display text-[22px] font-semibold tracking-[.12em] text-white">SONORA</span><span className="mt-0.5 block text-[8px] font-bold uppercase tracking-[.2em] muted">Music & Audio Academy</span></span>
  </Link>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, setLanguage, setTheme, online, user } = useSonora();
  const [mobileOpen, setMobileOpen] = useState(false);
  const lang = state.language;
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.classList.remove('theme-sepia', 'theme-high-contrast');
    if (state.theme !== 'studio') document.body.classList.add(`theme-${state.theme}`);
    document.documentElement.lang = lang;
  }, [state.theme, lang]);

  const nav = <nav className="flex flex-col gap-1">
    {NAV.map((item) => {
      const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href.replace(/\/$/, ''));
      const Icon = item.icon;
      return <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${active ? 'border border-amber/25 bg-amber/10 text-gold' : 'border border-transparent muted hover:bg-white/[.04] hover:text-white'}`}>
        <Icon size={17} strokeWidth={1.7} /><span>{t(lang, item.key)}</span>{active && <ChevronRight size={13} className="ml-auto" />}
      </Link>;
    })}
  </nav>;

  return <div className="min-h-screen">
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-obsidian/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1500px] items-center gap-5 px-5 lg:px-8">
        <button className="secondary-button !p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
        <Logo />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div className={`hidden items-center gap-2 text-[11px] sm:flex ${online ? 'text-mint' : 'text-coral'}`}>{online ? <Wifi size={14} /> : <WifiOff size={14} />}{online ? t(lang, 'online') : t(lang, 'offline')}</div>
          <label className="flex items-center gap-2 rounded-lg border border-line bg-panel px-2.5 py-2 text-xs">
            <Globe2 size={14} className="text-amber" />
            <select aria-label="Language" value={lang} onChange={(e) => setLanguage(e.target.value as typeof lang)} className="bg-transparent text-white outline-none">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code} className="bg-panel">{l.native}</option>)}
            </select>
          </label>
          <Link href="/account/" className="secondary-button !px-3 !py-2"><span className="hidden sm:inline">{user ? user.email?.split('@')[0] : t(lang, 'login')}</span><span className="sm:hidden">Account</span></Link>
        </div>
      </div>
    </header>

    <div className="mx-auto flex max-w-[1500px] gap-8 px-5 lg:px-8">
      <aside className="no-print sticky top-[72px] hidden h-[calc(100vh-72px)] w-[218px] shrink-0 flex-col overflow-y-auto py-8 scrollbar-thin lg:flex">
        <div className="mb-5 px-3 text-[10px] font-bold uppercase tracking-[.18em] muted">Learning ecosystem</div>
        {nav}
        <div className="mt-auto pt-8">
          <div className="panel-flat p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-gold"><AudioLines size={15} /> Study mode</div>
            <p className="text-[11px] leading-5 muted">Read, listen, experiment. Your progress stays on this device until you sign in.</p>
            <div className="mt-3 flex gap-2">
              <button className="text-[10px] font-bold text-mint hover:text-white" onClick={() => setTheme(state.theme === 'studio' ? 'sepia' : 'studio')}>{state.theme === 'studio' ? 'Sepia' : 'Dark'}</button>
              <span className="text-line">·</span>
              <button className="text-[10px] font-bold text-mint hover:text-white" onClick={() => setTheme(state.theme === 'high-contrast' ? 'studio' : 'high-contrast')}>Contrast</button>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 py-8 lg:py-10">{children}</main>
    </div>

    {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden">
      <button className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
      <div className="absolute left-0 top-0 h-full w-[290px] overflow-y-auto border-r border-line bg-panel p-5 shadow-2xl">
        <div className="mb-8 flex items-center justify-between"><Logo /><button className="secondary-button !p-2" onClick={() => setMobileOpen(false)} aria-label="Close"><X size={18} /></button></div>
        {nav}
        <div className="mt-8 border-t border-line pt-5"><div className="label">Reading theme</div><div className="flex gap-2"><button className="secondary-button" onClick={() => setTheme('studio')}>Studio</button><button className="secondary-button" onClick={() => setTheme('sepia')}>Sepia</button><button className="secondary-button" onClick={() => setTheme('high-contrast')}>Contrast</button></div></div>
      </div>
    </div>}
  </div>;
}
