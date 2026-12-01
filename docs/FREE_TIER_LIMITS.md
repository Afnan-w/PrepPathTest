# Free-tier limits to watch

Free tiers change. Verify current numbers in each provider's dashboard before launch. The app is designed to stay well inside them.

| Service | Free allowance (approximate) | PrepPathTest mitigation |
| --- | --- | --- |
| Vercel Hobby | Free static hosting with automatic Git deploys | Static build only; no serverless calls |
| Supabase Postgres | ~500 MB database | Local-first writes; small JSON payloads |
| Supabase Auth | ~50k monthly active users | Guest mode reduces account creation |
| Supabase Storage | ~1 GB | Only admin-uploaded audio; TTS scripts need no storage |
| Supabase Edge Functions | Monthly invocation allowance | AI cache + daily per-user limit + queue |
| Google Gemini free tier | Daily request/token allowance | Hash cache, 20 calls/day default, provider fallback |
| Groq free tier | Requests per minute/day | Same cache + rate limit |
| OpenRouter free models | Model-specific request limits | Choose free models only; fallback chain |
| Browser Web Speech | Free, browser-dependent | Typed-answer fallback when unsupported |

## Quota safety features

1. `ai_cache` stores responses by prompt hash for 30 days.
2. `ai_usage` enforces a per-user daily cap (`AI_DAILY_LIMIT`, default 20).
3. `ai_jobs` queues long feedback work and a scheduled worker processes it.
4. The UI shows friendly limit messages instead of retry storms.
5. Explanations are lazily generated and cached per question.

## Things that can break on free tiers

- Supabase free projects pause after extended inactivity — the first request after waking may be slow.
- Edge Function cold starts add latency; the UI shows loading states.
- Vercel free build minutes are finite; avoid unnecessary rebuilds.
- Free AI models can be rate-limited during peak hours; the proxy tries other configured providers.
