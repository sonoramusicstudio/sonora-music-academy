import { Suspense } from 'react';
import { Library } from '@/components/library';

export default function LibraryPage() {
  return <Suspense fallback={<div className="text-sm text-slate-400">Loading library…</div>}><Library /></Suspense>;
}
