'use client';

import React, { useState } from 'react';
import { LogIn, LogOut, User, Cloud, CloudOff, Download, Moon, Sun, BookOpen, Target, Loader2, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { signIn, signOut, signUp } from '@/lib/supabase';
import { useSonora } from '@/lib/progress-context';
import { exportStateJson } from '@/lib/storage';
import { LOCALES, t, UI } from '@/lib/i18n';
import type { Locale, ReadingTheme } from '@/lib/types';
import { Badge, Eyebrow, Panel, Slider, Toggle } from './ui';

export function AccountPage() {
  const { state, ready, online, userEmail, role, setLocale, setTheme, setPracticeGoal, syncNow, refreshAuth } = useSonora();
  const locale = state.locale;
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const submit = async () => {
    setBusy(true);
    setAuthError(null);
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else {
        const { error } = await signUp(email, password, name || email.split('@')[0], locale);
        if (error) throw error;
      }
      await refreshAuth();
    } catch (err) {
      setAuthError((err as Error).message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const doSync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    await syncNow();
    setSyncing(false);
    setSyncMsg(userEmail ? t(UI.account.synced, locale) : t(UI.account.syncFailed, locale));
  };

  const exportData = () => {
    const blob = new Blob([exportStateJson(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sonora-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <div>
        <Eyebrow>{t(UI.nav.account, locale)}</Eyebrow>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white">Account & preferences</h1>
        <p className="mt-1 text-xs text-slate-400">Local-first learning. Progress is always stored on this device; sign in to sync it across devices.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Auth + sync */}
        <div className="space-y-5">
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><User size={15} className="text-brass-400" /> {userEmail ? t(UI.account.signedInAs, locale) : mode === 'login' ? t(UI.account.login, locale) : t(UI.account.signup, locale)}</h3>
            {userEmail ? (
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-ink-700 bg-ink-900/50 px-4 py-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{userEmail}</div>
                    <div className="text-[11px] capitalize text-slate-500">role: {role}</div>
                  </div>
                  <Badge tone={role === 'admin' ? 'brass' : 'signal'} className="capitalize">{role}</Badge>
                </div>
                <button type="button" onClick={() => void signOut().then(() => refreshAuth())} className="btn-ghost w-full !text-sm"><LogOut size={14} /> {t(UI.account.logout, locale)}</button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setMode('login')} className={clsx('flex-1 rounded-lg border py-1.5 text-xs font-semibold', mode === 'login' ? 'border-brass-400 bg-brass-400/15 text-brass-300' : 'border-ink-700 text-slate-400')}>{t(UI.account.login, locale)}</button>
                  <button type="button" onClick={() => setMode('signup')} className={clsx('flex-1 rounded-lg border py-1.5 text-xs font-semibold', mode === 'signup' ? 'border-brass-400 bg-brass-400/15 text-brass-300' : 'border-ink-700 text-slate-400')}>{t(UI.account.signup, locale)}</button>
                </div>
                {mode === 'signup' && (
                  <input className="input" placeholder="Display name" value={name} onChange={(e) => setName(e.target.value)} />
                )}
                <input className="input" type="email" placeholder={t(UI.account.email, locale)} value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className="input" type="password" placeholder={t(UI.account.password, locale)} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
                {authError && <div className="rounded-lg border border-coral bg-coral/10 px-3 py-2 text-xs text-coral">{authError}</div>}
                <button type="button" onClick={() => void submit()} disabled={busy} className="btn-primary w-full !text-sm">
                  {busy ? <><Loader2 size={14} className="animate-spin" /> …</> : <><LogIn size={14} /> {mode === 'login' ? t(UI.account.login, locale) : t(UI.account.signup, locale)}</>}
                </button>
              </div>
            )}
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Cloud size={15} className={online ? 'text-signal-400' : 'text-slate-600'} /> {t(UI.account.sync, locale)}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <Badge tone={online ? 'signal' : 'coral'}>{online ? t(UI.common.online, locale) : 'Offline'}</Badge>
              {!ready && <span className="text-slate-500">Loading…</span>}
              <button type="button" onClick={() => void doSync()} disabled={syncing || !userEmail} className="btn-ghost !py-1.5 !text-xs">
                {syncing ? <><Loader2 size={12} className="animate-spin" /> Syncing…</> : <><Cloud size={12} /> {t(UI.account.sync, locale)}</>}
              </button>
            </div>
            {syncMsg && <p className="mt-2 text-xs text-slate-400">{syncMsg}</p>}
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-ink-700 bg-ink-950/60 px-3 py-2 text-[11px] text-slate-500">
              <CloudOff size={13} className="mt-0.5 shrink-0" />
              <span>{t(UI.account.offlineData, locale)}</span>
            </div>
          </Panel>
        </div>

        {/* Preferences */}
        <div className="space-y-5">
          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><BookOpen size={15} className="text-brass-400" /> {t(UI.account.locale, locale)}</h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {LOCALES.map((l) => (
                <button key={l.code} type="button" onClick={() => setLocale(l.code as Locale)}
                  className={clsx('rounded-lg border px-2 py-2 text-center text-xs font-semibold',
                    state.locale === l.code ? 'border-brass-400 bg-brass-400/15 text-brass-300' : 'border-ink-700 text-slate-400')}>
                  {l.label}
                </button>
              ))}
            </div>
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Moon size={15} className="text-brass-400" /> {t(UI.account.reading, locale)}</h3>
            <div className="mt-3 space-y-2">
              {([['midnight', 'Midnight'], ['paper', 'Paper'], ['sepia', 'Sepia']] as [ReadingTheme, string][]).map(([theme, label]) => (
                <Toggle key={theme} label={label} checked={state.theme === theme} onChange={(v) => v && setTheme(theme)} />
              ))}
            </div>
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Target size={15} className="text-brass-400" /> {t(UI.account.practice, locale)}</h3>
            <div className="mt-3"><Slider label="Minutes" value={state.practiceGoalMinutes} min={5} max={120} step={5} unit=" /wk" onChange={setPracticeGoal} /></div>
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white"><Download size={15} className="text-brass-400" /> {t(UI.account.export, locale)}</h3>
            <p className="mt-2 text-xs text-slate-400">Download a JSON snapshot of progress, bookmarks, notes, quiz scores and tutor history.</p>
            <button type="button" onClick={exportData} className="btn-ghost mt-3 w-full !text-sm"><Download size={13} /> JSON export</button>
          </Panel>

          <Panel className="p-4 flex items-center gap-2 text-[11px] text-slate-500">
            <CheckCircle2 size={13} className="text-signal-400" /> SONORA · V1.0 · static-export PWA · Web Audio API
          </Panel>
        </div>
      </div>
    </div>
  );
}
