'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock3, FileText, Settings2, Workflow } from 'lucide-react';
import { DAW_PATHS } from '@/lib/content/curriculum';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { Badge, Card, PageHeading } from './ui';

export function DawAcademy() {
  const { state } = useSonora();
  const lang = state.language;
  const [selected, setSelected] = useState('cubase-5');
  const path = DAW_PATHS.find((p) => p.id === selected) ?? DAW_PATHS[0];
  return <div>
    <PageHeading eyebrow="Version-aware DAW training" title={t(lang, 'daw')} description="Dedicated learning paths for Cubase 5, Studio One and Pro Tools. Content is tied to the specific version so unfamiliar features are never invented." action={<Badge tone="amber"><Settings2 size={12} /> Version aware</Badge>} />
    <div className="grid gap-4 md:grid-cols-3">{DAW_PATHS.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} className={`panel p-5 text-left transition ${selected === item.id ? '!border-amber/50 shadow-glow' : 'hover:border-line'}`}><div className="flex items-center justify-between"><Workflow size={20} className={selected === item.id ? 'text-gold' : 'text-muted'} /><Badge tone={selected === item.id ? 'amber' : 'muted'}>{selected === item.id ? 'Selected' : 'Path'}</Badge></div><h2 className="display mt-5 text-2xl text-white">{item.name}</h2><p className="mt-2 text-[11px] leading-5 muted">{item.versionNote}</p></button>)}</div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]"><Card className="p-6"><div className="mb-5 flex items-center justify-between"><div><div className="eyebrow mb-2">Selected learning path</div><h2 className="display text-3xl text-white">{path.name}</h2></div><Badge tone="mint">Original curriculum</Badge></div><p className="text-xs leading-6 muted">{path.versionNote}</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{path.topics.map((topic, i) => <div key={topic} className="flex items-center gap-3 rounded-xl border border-line bg-black/20 p-3"><span className="font-mono text-[10px] text-amber">{String(i + 1).padStart(2, '0')}</span><span className="text-xs text-white">{topic}</span><CheckCircle2 size={14} className="ml-auto text-mint" /></div>)}</div><div className="mt-6 rounded-xl border border-amber/20 bg-amber/[.05] p-4 text-xs leading-6 text-gold">Version note: Cubase 5 is a 2009 release. Modern Cubase features, menu names and workflow shortcuts are deliberately excluded from this path.</div></Card><Card className="p-6"><div className="eyebrow mb-2">Workflow</div><h2 className="display text-2xl text-white">From session to delivery</h2><ol className="mt-5 space-y-4">{['Set up the project, sample rate and I/O.', 'Record or program audio and MIDI tracks.', 'Edit, quantize and automate with version-appropriate tools.', 'Route buses, shape the mix and check monitoring.', 'Export and verify the delivery file.'].map((step, i) => <li key={step} className="flex gap-3 text-xs leading-5 muted"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber/10 font-mono text-[10px] text-gold">{i + 1}</span>{step}</li>)}</ol><Link href="/library/" className="gold-button mt-6">Open textbook library <ArrowRight size={14} /></Link></Card></div>
    <div className="mt-6 grid gap-3 sm:grid-cols-3">{['Cubase 5 · version-specific', 'Studio One · arrangement workflow', 'Pro Tools · session & bus routing'].map((label) => <div key={label} className="panel-flat p-4 text-xs text-white"><FileText size={16} className="mb-3 text-gold" />{label}<div className="mt-2 text-[10px] muted">Detailed lessons in editorial authoring</div></div>)}</div>
  </div>;
}
