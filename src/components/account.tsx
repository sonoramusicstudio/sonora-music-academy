'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Download, LogIn, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useSonora } from '@/lib/progress-context';
import { signInWithEmail, signOut, signUpWithEmail, getSupabase } from '@/lib/supabase';
import { LANGUAGES, t } from '@/lib/i18n';
import { downloadBlob } from '@/lib/audio-engine';
import { Badge, Card, PageHeading } from './ui';

export function Account() {
  const { state, user, online, setLanguage, setTheme, setFontSize, refreshUser, exportBackup } = useSonora();
  const lang = state.language;
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sbReady, setSbReady] = useState(false);
  useEffect(() => { setSbReady(Boolean(getSupabase())); }, []);
  const sb = sbReady ? getSupabase() : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'signin') {
        const result = await signInWithEmail(email, password);
        if (result.error) throw result.error;
        setMessage('Signed in. Cloud progress sync is now available.');
      } else {
        const result = await signUpWithEmail(email, password, displayName);
        if (result.error) throw result.error;
        setMessage(result.data.session ? 'Account created and signed in.' : 'Account created. Check your email to confirm, then sign in.');
      }
      await refreshUser();
      setPassword('');
    } catch (err) { setError(err instanceof Error ? err.message : 'Authentication failed.'); }
    finally { setBusy(false); }
  };
  const logout = async () => { await signOut(); await refreshUser(); setMessage('Signed out. Local learning data remains on this device.'); };

  return <div>
    <PageHeading eyebrow="Student account & preferences" title={t(lang, 'login')} description="Use a local study profile immediately, or connect a Supabase account to sync progress and private notes across devices." action={<Badge tone={user ? 'mint' : 'muted'}>{user ? <><CheckCircle2 size={12} /> Cloud account</> : 'Local learning mode'}</Badge>} />
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <Card className="p-6 sm:p-7">{user ? <div><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-mint/10 text-mint"><UserRound size={23} /></div><div className="eyebrow mb-2">Signed in</div><h2 className="display text-2xl text-white">{user.user_metadata?.display_name || user.email?.split('@')[0] || 'SONORA learner'}</h2><p className="mt-2 break-all text-xs muted">{user.email}</p><div className="mt-6 rounded-xl border border-mint/20 bg-mint/[.05] p-4 text-xs leading-6 text-mint">Your progress and notes are protected by row-level security. Private audio is never public by default.</div><div className="mt-6 flex flex-wrap gap-3"><Link href="/admin/" className="secondary-button"><ShieldCheck size={15} /> Admin Studio</Link><button className="secondary-button" onClick={() => void logout()}><LogOut size={15} /> {t(lang, 'logout')}</button></div></div> : <div><div className="mb-5 flex gap-2"><button className={`secondary-button ${mode === 'signin' ? '!border-amber/50 !text-gold' : ''}`} onClick={() => { setMode('signin'); setError(''); setMessage(''); }}><LogIn size={14} /> Sign in</button><button className={`secondary-button ${mode === 'signup' ? '!border-amber/50 !text-gold' : ''}`} onClick={() => { setMode('signup'); setError(''); setMessage(''); }}>Create account</button></div><form onSubmit={submit} className="space-y-4">{mode === 'signup' && <label><span className="label">Display name</span><input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="How should we address you?" /></label>}<label><span className="label">{t(lang, 'email')}</span><input required type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label><span className="label">{t(lang, 'password')}</span><input required minLength={8} type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>{error && <div className="rounded-lg border border-coral/30 bg-coral/5 p-3 text-xs leading-5 text-coral">{error}</div>}{message && <div className="rounded-lg border border-mint/30 bg-mint/5 p-3 text-xs leading-5 text-mint">{message}</div>}<button disabled={busy || !sb} className="gold-button w-full" type="submit">{busy ? t(lang, 'loading') : mode === 'signin' ? t(lang, 'signIn') : t(lang, 'signUp')}</button>{!sb && <p className="text-[11px] text-coral">Supabase is not configured for this deployment.</p>}</form><p className="mt-4 text-[11px] leading-5 muted">Passwords are handled by Supabase Auth. SONORA never receives or stores your password.</p></div>}</Card>

      <div className="space-y-5"><Card className="p-6"><div className="eyebrow mb-2">Learning preferences</div><h2 className="display text-2xl text-white">Make SONORA yours</h2><div className="mt-6 space-y-5"><label><span className="label">{t(lang, 'language')}</span><select className="input" value={lang} onChange={(e) => setLanguage(e.target.value as typeof lang)}>{LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native} · {l.label}</option>)}</select></label><label><span className="label">Reading theme</span><select className="input" value={state.theme} onChange={(e) => setTheme(e.target.value as typeof state.theme)}><option value="studio">Studio dark</option><option value="sepia">Sepia paper</option><option value="high-contrast">High contrast</option></select></label><label><span className="label">Font size · {state.fontSize}px</span><input type="range" min="13" max="24" value={state.fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="range" /></label></div></Card><Card className="p-6"><div className="eyebrow mb-2">Local data & sync</div><h3 className="text-sm font-semibold text-white">{online ? 'Online' : 'Offline'} · {state.pendingSync.length} pending changes</h3><p className="mt-2 text-xs leading-6 muted">Progress is stored locally first. After sign-in, newer progress is merged with the cloud record; private content is not cached indiscriminately.</p><button className="secondary-button mt-4" onClick={() => downloadBlob(exportBackup(), 'sonora-learning-backup.json', 'application/json')}><Download size={14} /> Export local backup</button></Card><Card className="p-6"><div className="eyebrow mb-2">Security</div><div className="flex gap-3"><ShieldCheck size={19} className="mt-0.5 shrink-0 text-mint" /><p className="text-xs leading-6 muted">The publishable key is safe for browser use with RLS. Service-role and AI provider keys are server-only and are never included in the static client bundle.</p></div></Card></div>
    </div>
  </div>;
}
