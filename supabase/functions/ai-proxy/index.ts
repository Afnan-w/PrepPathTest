import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type Message = { role: 'system' | 'user' | 'assistant'; content: string };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

async function hash(text: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 40);
}

async function callProvider(messages: Message[], wantsJson: boolean) {
  const configured = (Deno.env.get('AI_PROVIDER') ?? 'gemini').toLowerCase();
  const order = [configured, 'gemini', 'groq', 'openrouter'].filter(
    (value, index, all) => all.indexOf(value) === index,
  );
  let lastError = 'No AI provider configured';

  for (const provider of order) {
    const model = provider === configured
      ? Deno.env.get('AI_MODEL') ?? defaultModel(provider)
      : defaultModel(provider);
    const apiKey =
      provider === 'gemini'
        ? Deno.env.get('GEMINI_API_KEY')
        : provider === 'groq'
          ? Deno.env.get('GROQ_API_KEY')
          : Deno.env.get('OPENROUTER_API_KEY');
    if (!apiKey) continue;

    try {
      let text = '';
      if (provider === 'gemini') {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: messages.map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
              })),
              generationConfig: {
                temperature: 0.3,
                ...(wantsJson ? { responseMimeType: 'application/json' } : {}),
              },
            }),
          },
        );
        if (!response.ok) throw new Error(`Gemini ${response.status}`);
        const data = await response.json();
        text = (data.candidates?.[0]?.content?.parts ?? [])
          .map((part: { text?: string }) => part.text ?? '')
          .join('');
      } else {
        const endpoint =
          provider === 'groq'
            ? 'https://api.groq.com/openai/v1/chat/completions'
            : 'https://openrouter.ai/api/v1/chat/completions';
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': Deno.env.get('PUBLIC_SITE_URL') ?? 'https://preppathtest.vercel.app',
            'X-Title': Deno.env.get('APP_NAME') ?? 'PrepPathTest',
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.3,
            ...(wantsJson ? { response_format: { type: 'json_object' } } : {}),
          }),
        });
        if (!response.ok) throw new Error(`${provider} ${response.status}`);
        const data = await response.json();
        text = data.choices?.[0]?.message?.content ?? '';
      }
      if (text) return { text, provider, model };
      lastError = `${provider} returned no text`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }
  throw new Error(lastError);
}

function defaultModel(provider: string) {
  if (provider === 'groq') return 'llama-3.3-70b-versatile';
  if (provider === 'openrouter') return 'meta-llama/llama-3.3-70b-instruct';
  return 'gemini-2.0-flash';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: 'Server not configured' }, 500);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data, error } = await userClient.auth.getUser();
    if (error || !data.user) return json({ error: 'Unauthorized' }, 401);

    const body = await req.json();
    const messages = (body.messages ?? []) as Message[];
    if (!Array.isArray(messages) || messages.length === 0) {
      return json({ error: 'messages are required' }, 400);
    }

    const service = createClient(supabaseUrl, serviceKey);
    const day = new Date().toISOString().slice(0, 10);
    const limit = Number(Deno.env.get('AI_DAILY_LIMIT') ?? '20');
    const { data: usage } = await service
      .from('ai_usage')
      .select('count')
      .eq('user_id', data.user.id)
      .eq('day', day)
      .maybeSingle();
    if ((usage?.count ?? 0) >= limit) {
      return json(
        { error: `Daily AI limit reached (${limit}). Cached feedback still works — try again tomorrow.` },
        429,
      );
    }

    const key = await hash(JSON.stringify(messages) + String(Boolean(body.json)));
    const { data: cached } = await service.from('ai_cache').select('value').eq('key', key).maybeSingle();
    if (cached?.value) {
      return json({ text: cached.value, provider: 'cache', model: 'cache', cached: true });
    }

    const result = await callProvider(messages, Boolean(body.json));
    await service.from('ai_cache').upsert({ key, value: result.text });
    await service
      .from('ai_usage')
      .upsert({ user_id: data.user.id, day, count: (usage?.count ?? 0) + 1 });
    return json({ ...result, cached: false });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});
