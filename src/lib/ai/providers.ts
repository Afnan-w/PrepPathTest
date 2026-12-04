import { envConfig, isSupabaseConfigured } from '../../config/env';
import { supabase } from '../supabase/client';
import type { AIProviderAdapter } from './types';

/** Server-side adapter: the Edge Function holds the real API key. */
export const edgeProvider: AIProviderAdapter = {
  name: 'supabase-edge',
  async complete(messages, options) {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured; using local mock provider.');
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30_000);
    let response: Response;
    try {
      response = await fetch(`${envConfig.supabaseUrl}/functions/v1/ai-proxy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${envConfig.supabaseAnonKey}`,
        },
        body: JSON.stringify({ messages, json: Boolean(options?.json) }),
        signal: controller.signal,
      });
    } finally {
      window.clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`AI proxy returned ${response.status}`);
    const data = (await response.json()) as { text?: string };
    if (!data.text) throw new Error('AI proxy returned no text');
    return data.text;
  },
};

/**
 * Deterministic offline fallback. It never calls a paid service and keeps the app
 * fully testable with no keys. Production always prefers the Edge Function.
 */
export const mockProvider: AIProviderAdapter = {
  name: 'local-mock',
  async complete(messages) {
    const system = messages.find((m) => m.role === 'system')?.content ?? '';
    const user = messages.filter((m) => m.role === 'user').map((m) => m.content).join('\n');
    if (system.includes('[kind:writing]')) {
      return JSON.stringify({
        criteria: { taskResponse: 7, coherence: 7, lexical: 6.5, grammar: 6.5 },
        band: 7,
        strengths: ['Clear position', 'Relevant examples'],
        weaknesses: ['Some repetition of key phrases', 'Limited complex structures'],
        recommendations: ['Use varied linking words', 'Proofread article endings', 'Add one extended example'],
        corrections: [
          { original: 'very good', suggestion: 'highly beneficial' },
          { original: 'in my opinion I think', suggestion: 'I would argue that' },
        ],
        improvedSample: `Sample improved answer (mock):\n\n${user.slice(0, 240)}...`,
      });
    }
    if (system.includes('[kind:speaking]')) {
      return JSON.stringify({
        criteria: { fluency: 7, lexical: 6.5, grammar: 6.5, pronunciation: 7 },
        band: 7,
        strengths: ['Sustained answer', 'Clear examples'],
        weaknesses: ['A few hesitations', 'Limited range of collocations'],
        recommendations: ['Practise cue cards with a 2-minute timer', 'Learn 5 topic collocations this week'],
      });
    }
    if (system.includes('[kind:explanation]')) {
      return JSON.stringify({
        explanation:
          'The correct answer is supported by the passage. Match the key idea, then eliminate options that change the meaning.',
        tip: 'Underline the exact line that proves your answer before you submit.',
      });
    }
    if (system.includes('[kind:generate]')) {
      return JSON.stringify({
        prompt: 'Original practice question: identify the main idea of a short passage about urban gardens.',
        options: ['Community projects', 'Weather patterns', 'Historic buildings', 'Transport costs'],
        answer: 'Community projects',
        explanation: 'The passage focuses on how residents create shared green spaces.',
      });
    }
    return JSON.stringify({
      answer:
        'Here is a focused explanation. Break the question into its task words, find the relevant evidence, and write a concise answer. Remember that AI can be wrong — check the official criteria.',
    });
  },
};
