import { envConfig } from '../../config/env';
import { todayKey } from '../utils';

const usageKey = 'preppath-ai-usage';

interface Usage {
  day: string;
  count: number;
}

export function getUsage(): Usage {
  const raw = localStorage.getItem(usageKey);
  if (!raw) return { day: todayKey(), count: 0 };
  const parsed = JSON.parse(raw) as Usage;
  if (parsed.day !== todayKey()) return { day: todayKey(), count: 0 };
  return parsed;
}

export function checkRateLimit() {
  const usage = getUsage();
  if (usage.count >= envConfig.aiCallsPerDay) {
    throw new Error(
      `Daily AI limit reached (${envConfig.aiCallsPerDay} calls). Cached feedback still works — try again tomorrow or ask your admin to raise the limit.`,
    );
  }
}

export function incrementUsage() {
  const usage = getUsage();
  localStorage.setItem(usageKey, JSON.stringify({ day: usage.day, count: usage.count + 1 }));
}

export function rateLimitStatus() {
  const usage = getUsage();
  return {
    used: usage.count,
    limit: envConfig.aiCallsPerDay,
    remaining: Math.max(0, envConfig.aiCallsPerDay - usage.count),
  };
}
