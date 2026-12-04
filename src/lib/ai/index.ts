import { appConfig } from '../../config/app.config';
import { repo } from '../db/repo';
import { hashString } from '../utils';
import { checkRateLimit, incrementUsage } from './cache';
import { edgeProvider, mockProvider } from './providers';
import type { AICompletion, AIRequest } from './types';

export async function askAI(request: AIRequest): Promise<AICompletion> {
  const key = request.cacheKey ?? hashString(`${request.kind}:${JSON.stringify(request.messages)}`);

  const cached = await repo.cacheGet(key);
  if (cached) {
    return { text: cached.value, provider: 'cache', model: 'cache', cached: true };
  }

  checkRateLimit();

  let text: string;
  let provider = mockProvider.name;
  try {
    text = await edgeProvider.complete(request.messages, { json: true });
    provider = edgeProvider.name;
  } catch {
    text = await mockProvider.complete(request.messages, { json: true });
  }

  if (provider === edgeProvider.name) await repo.cacheSet(key, text);
  incrementUsage();

  return {
    text,
    provider,
    model: provider === mockProvider.name ? 'offline-mock' : 'env-configured',
    cached: false,
  };
}

export function systemPrompt(kind: string) {
  return `You are ${appConfig.name}'s careful exam coach. ${appConfig.aiNotice} Respond with valid JSON only. [kind:${kind}]`;
}

export async function processAiQueue() {
  const jobs = await repo.listJobs();
  for (const job of jobs.filter((j) => j.status === 'queued' || j.status === 'running')) {
    try {
      const payload = job.payload as { messages?: AIRequest['messages']; kind?: string };
      const result = await askAI({
        kind: job.kind,
        messages: payload.messages ?? [{ role: 'user', content: JSON.stringify(payload) }],
        cacheKey: `job:${job.id}`,
      });
      await repo.finishJob(job.id, result.text);
    } catch (error) {
      await repo.failJob(job.id, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}

export type { AICompletion, AIMessage, AIRequest } from './types';
