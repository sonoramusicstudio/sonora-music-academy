// Provider-independent, server-side AI tutor. Deploy with Supabase CLI.
// The function retrieves public approved chapters using the caller's JWT and
// never accepts service-role keys or private audio from the browser.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { question, language = 'en' } = await req.json() as { question?: string; language?: string };
    if (!question?.trim() || question.length > 2000) return Response.json({ error: 'A question of 1–2000 characters is required.' }, { status: 400, headers: cors });
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: chapters, error } = await supabase.from('textbook_chapters').select('slug,title,summary,reference_list').eq('status', 'published').limit(20);
    if (error) throw error;
    const approved = (chapters ?? []).map((c) => ({ slug: c.slug, title: c.title, summary: c.summary ?? '', references: c.reference_list ?? [] }));
    const apiKey = Deno.env.get('AI_PROVIDER_API_KEY');
    const baseUrl = Deno.env.get('AI_PROVIDER_BASE_URL');
    const model = Deno.env.get('AI_MODEL') ?? 'sonora-grounded';
    const system = `You are SONORA's music and audio engineering tutor. Use only the supplied approved chapter excerpts for factual claims. Cite chapter slugs. Do not invent DAW features, especially for Cubase 5. Separate established facts from suggestions. Respond in ${language}; preserve English technical terms. If the excerpts do not answer the question, say so.`;
    const context = JSON.stringify(approved);
    if (!apiKey || !baseUrl) {
      const first = approved[0];
      return Response.json({ answer: first ? `Approved SONORA reading: ${first.title}. ${first.summary}` : 'No published SONORA chapters are available yet.', citations: approved.slice(0, 3).map((c) => ({ slug: c.slug, title: c.title })), source: 'grounded-fallback' }, { headers: cors });
    }
    const response = await fetch(baseUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: `Question: ${question}\nApproved chapters: ${context}` }] }) });
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const data = await response.json() as { choices?: { message?: { content?: string } }[]; answer?: string };
    const answer = data.answer ?? data.choices?.[0]?.message?.content;
    if (!answer) throw new Error('AI provider returned no answer');
    return Response.json({ answer, citations: approved.slice(0, 3).map((c) => ({ slug: c.slug, title: c.title })), source: 'ai-provider' }, { headers: cors });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Tutor request failed' }, { status: 500, headers: cors });
  }
});
