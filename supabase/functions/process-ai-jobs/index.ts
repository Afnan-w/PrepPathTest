import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}

async function callProvider(messages: Array<{ role: string; content: string }>) {
  const provider = (Deno.env.get('AI_PROVIDER') ?? 'gemini').toLowerCase();
  const model = Deno.env.get('AI_MODEL') ?? 'gemini-2.0-flash';
  if (provider === 'groq' || provider === 'openrouter') {
    const key = provider === 'groq' ? Deno.env.get('GROQ_API_KEY') : Deno.env.get('OPENROUTER_API_KEY');
    if (!key) throw new Error(`${provider} key missing`);
    const endpoint = provider === 'groq'
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : 'https://openrouter.ai/api/v1/chat/completions';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, temperature: 0.3 }),
    });
    if (!response.ok) throw new Error(`${provider} ${response.status}`);
    const data = await response.json();
    return String(data.choices?.[0]?.message?.content ?? '');
  }
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) throw new Error('Gemini key missing');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
      }),
    },
  );
  if (!response.ok) throw new Error(`Gemini ${response.status}`);
  const data = await response.json();
  return (data.candidates?.[0]?.content?.parts ?? [])
    .map((part: { text?: string }) => part.text ?? '')
    .join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const secret = Deno.env.get('CRON_SECRET');
  if (secret && req.headers.get('x-cron-secret') !== secret) return json({ error: 'Unauthorized' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) return json({ error: 'Server not configured' }, 500);
  const service = createClient(supabaseUrl, serviceKey);

  const { data: jobs } = await service
    .from('ai_jobs')
    .select('*')
    .in('status', ['queued', 'running'])
    .order('created_at', { ascending: true })
    .limit(10);

  let processed = 0;
  for (const job of jobs ?? []) {
    await service.from('ai_jobs').update({ status: 'running' }).eq('id', job.id);
    try {
      const messages = Array.isArray(job.payload?.messages) ? job.payload.messages : [];
      const text = await callProvider(messages);
      await service.from('ai_jobs').update({ status: 'done', result: text }).eq('id', job.id);
      processed += 1;
    } catch (error) {
      await service
        .from('ai_jobs')
        .update({ status: 'error', error: error instanceof Error ? error.message : String(error) })
        .eq('id', job.id);
    }
  }
  return json({ processed });
});
