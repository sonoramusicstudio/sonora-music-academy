'use client';
import React from 'react';
import { ArrowRight, Inbox } from 'lucide-react';

export function Card({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <div id={id} className={`panel ${className}`}>{children}</div>;
}

export function Badge({ children, tone = 'muted' }: { children: React.ReactNode; tone?: 'amber' | 'mint' | 'muted' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const safe = Math.max(0, Math.min(100, value));
  return <div>
    {label && <div className="mb-2 flex items-center justify-between text-xs muted"><span>{label}</span><span>{safe}%</span></div>}
    <div className="progress-track" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}><div className="progress-fill" style={{ width: `${safe}%` }} /></div>
  </div>;
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
    <div className="max-w-3xl">
      <div className="eyebrow mb-3">{eyebrow}</div>
      <h1 className="display text-4xl font-semibold text-white sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 max-w-2xl text-sm leading-7 muted">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="panel flex flex-col items-center px-6 py-14 text-center">
    <div className="mb-4 rounded-full border border-line bg-elevated p-3 text-muted"><Inbox size={22} /></div>
    <h3 className="display text-xl text-white">{title}</h3>
    <p className="mt-2 max-w-md text-sm leading-6 muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="inline-flex items-center gap-2 text-xs font-bold text-gold hover:text-white">{children}<ArrowRight size={14} /></a>;
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <label className="block"><span className="label">{label}</span>{children}{hint && <span className="mt-1 block text-[11px] muted">{hint}</span>}</label>;
}
