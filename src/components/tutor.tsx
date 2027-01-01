'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Bot, CheckCircle2, MessageSquare, ShieldCheck, Sparkles } from 'lucide-react';
import { groundedTutorAnswer, type GroundedTutorResult } from '@/lib/tutor';
import { useSonora } from '@/lib/progress-context';
import { t } from '@/lib/i18n';
import { getSupabase, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase';
import { Badge, Card, PageHeading } from './ui';

interface HistoryItem { question: string; result: GroundedTutorResult }

export function Tutor() {
  const { state } = useSonora();
  const lang = state.language;
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Grounded chapter retrieval is ready.');

  const ask = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const query = question.trim();
    if (!query || busy) return;
    setBusy(true); setStatus('Searching approved SONORA chapters…');
    const local = groundedTutorAnswer(query, lang);
    let result = local;
    // The Edge Function is optional. If it is not deployed, the deterministic
    // citation-first fallback remains available and is labelled as such.
    try {
      const sb = getSupabase();
      const { data: { session } } = sb ? await sb.auth.getSession() : { data: { session: null } };
      if (session) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 8000);
        const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-tutor`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}`, apikey: SUPABASE_PUBLISHABLE_KEY },
          body: JSON.stringify({ question: query, language: lang }),
          signal: controller.signal,
        });
        window.clearTimeout(timer);
        if (response.ok) {
          const data = await response.json() as { answer?: string; citations?: { slug: string; title: string }[] };
          if (data.answer) result = { answer: data.answer, citations: data.citations ?? local.citations, source: 'edge-function' };
        }
      }
    } catch { /* local grounded fallback is intentional */ }
    setHistory((items) => [{ question: query, result }, ...items]);
    setQuestion(''); setBusy(false); setStatus(result.source === 'edge-function' ? 'AI tutor response grounded in retrieved chapters.' : 'Grounded fallback · no external AI response was required.');
  };

  return <div>
    <PageHeading eyebrow="Provider-independent learning assistant" title={t(lang, 'tutor')} description="Ask about theory, mixing, mastering or DAW workflow. Answers are grounded in approved SONORA chapters and include direct citations; suggestions are labelled separately from established facts." action={<Badge tone="mint"><ShieldCheck size={12} /> Server-side keys only</Badge>} />
    <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
      <Card className="p-5 sm:p-6"><div className="mb-5 flex items-center gap-3"><div className="rounded-xl bg-amber/10 p-3 text-gold"><Bot size={22} /></div><div><div className="eyebrow mb-1">SONORA tutor</div><h2 className="display text-2xl text-white">What are you working on?</h2></div></div><form onSubmit={ask}><label className="label" htmlFor="tutor-question">Your question</label><textarea id="tutor-question" className="input min-h-28 resize-y" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="For example: How should I high-pass a vocal without making it thin?" /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[11px] muted">{status}</span><button className="gold-button" disabled={!question.trim() || busy} type="submit"><Sparkles size={14} />{busy ? 'Thinking…' : 'Ask tutor'}</button></div></form><div className="mt-5 flex flex-wrap gap-2">{['How does LUFS differ from RMS?', 'Why does a high-pass filter thin a vocal?', 'Explain Dorian mode', 'How do I avoid true-peak clipping?'].map((suggestion) => <button key={suggestion} onClick={() => setQuestion(suggestion)} className="rounded-full border border-line px-3 py-1.5 text-[10px] muted hover:border-amber/40 hover:text-gold">{suggestion}</button>)}</div>
        <div className="mt-7 space-y-4">{history.length === 0 ? <div className="rounded-xl border border-dashed border-line p-6 text-center text-xs leading-6 muted"><MessageSquare size={20} className="mx-auto mb-3 text-amber" />Your cited explanations and practice recommendations will appear here.</div> : history.map((item, i) => <div key={`${item.question}-${i}`} className="rounded-xl border border-line bg-black/20 p-4"><div className="text-xs font-semibold text-gold">{item.question}</div><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-white">{item.result.answer}</p><div className="mt-3 flex flex-wrap gap-2">{item.result.citations.map((citation) => <Link key={citation.slug} href={`/library/${citation.slug}/`} className="inline-flex items-center gap-1 rounded-lg border border-mint/25 bg-mint/[.06] px-2 py-1 text-[10px] text-mint hover:border-mint/50"><BookOpen size={11} />{citation.title}<ArrowRight size={10} /></Link>)}</div><div className="mt-3 text-[10px] muted">{item.result.source === 'edge-function' ? 'AI provider response · citations retrieved from SONORA' : 'Deterministic grounded fallback · no ungrounded AI claim'}</div></div>)}</div>
      </Card>
      <aside className="space-y-5"><Card className="p-5"><div className="eyebrow mb-2">Grounding rules</div><h3 className="display text-xl text-white">Useful, not hallucinatory.</h3><ul className="mt-4 space-y-3 text-xs leading-6 muted"><li className="flex gap-2"><CheckCircle2 size={14} className="mt-1 shrink-0 text-mint" />Approved SONORA chapters are the source of educational claims.</li><li className="flex gap-2"><CheckCircle2 size={14} className="mt-1 shrink-0 text-mint" />Every answer links back to relevant reading.</li><li className="flex gap-2"><CheckCircle2 size={14} className="mt-1 shrink-0 text-mint" />DAW answers must respect the selected version.</li><li className="flex gap-2"><CheckCircle2 size={14} className="mt-1 shrink-0 text-mint" />Private audio and personal data are never sent without consent.</li></ul></Card><Card className="p-5"><div className="eyebrow mb-2">Deployment status</div><h3 className="text-sm font-semibold text-white">Optional AI provider</h3><p className="mt-2 text-xs leading-6 muted">The included Supabase Edge Function reads <code>AI_PROVIDER_API_KEY</code>, <code>AI_PROVIDER_BASE_URL</code> and <code>AI_MODEL</code> on the server. Without those secrets, the local grounded fallback is used.</p><div className="mt-4"><Badge tone="amber">Function not deployed yet</Badge></div></Card><Card className="p-5"><div className="eyebrow mb-2">Privacy</div><p className="text-xs leading-6 muted">Do not paste private recordings, account credentials or other people’s personal data into the tutor.</p></Card></aside>
    </div>
  </div>;
}
