'use client';

import React from 'react';
import clsx from 'clsx';

export function Panel({ children, className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('panel', className)} {...rest}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx('eyebrow', className)}>{children}</div>;
}

export function Heading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, tone = 'brass', className }: {
  children: React.ReactNode; tone?: 'brass' | 'signal' | 'muted' | 'coral'; className?: string;
}) {
  const tones = {
    brass: 'bg-brass-400/12 text-brass-300 border-brass-400/30',
    signal: 'bg-signal-400/12 text-signal-300 border-signal-400/30',
    muted: 'bg-ink-750 text-slate-300 border-ink-700',
    coral: 'bg-coral/12 text-coral border-coral/30',
  };
  return <span className={clsx('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', tones[tone], className)}>{children}</span>;
}

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, hint }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void; hint?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <span className="font-mono text-xs text-brass-300">{Number.isInteger(step) ? value : value.toFixed(step < 0.01 ? 3 : step < 0.1 ? 2 : 1)}{unit}</span>
      </div>
      <input
        type="range" className="w-full" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={label}
      />
      {hint && <p className="mt-1 text-[10px] text-slate-500">{hint}</p>}
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-slate-300 hover:bg-ink-800">
      <span>{label}</span>
      <span className={clsx('relative h-5 w-9 rounded-full transition-colors', checked ? 'bg-brass-400' : 'bg-ink-700')}>
        <span className={clsx('absolute top-0.5 h-4 w-4 rounded-full bg-ink-950 transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
      </span>
    </button>
  );
}

export function MeterBar({ label, valueDb, minDb = -60, maxDb = 0, tone = 'signal' }: {
  label: string; valueDb: number; minDb?: number; maxDb?: number; tone?: 'signal' | 'brass' | 'coral';
}) {
  const pct = Math.max(0, Math.min(100, ((valueDb - minDb) / (maxDb - minDb)) * 100));
  const color = tone === 'coral' ? 'bg-coral' : tone === 'brass' ? 'bg-brass-400' : 'bg-signal-400';
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-slate-200">{valueDb <= -119 ? '−∞' : valueDb.toFixed(1)} dB</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink-750">
        <div className={clsx('h-full rounded-full transition-all duration-75', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon: React.ReactNode; title: string; description: string; action?: React.ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-800 text-brass-400">{icon}</div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ProgressRing({ percent, size = 76 }: { percent: number; size?: number }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#242A39" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E8B85C" strokeWidth="6"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, percent)) / 100)} />
      </svg>
      <span className="absolute font-mono text-sm font-bold text-white">{percent}%</span>
    </div>
  );
}
