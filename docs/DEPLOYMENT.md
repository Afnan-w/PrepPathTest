# Free deployment guide

Everything below uses free tiers. No credit card is required for Vercel Hobby, Supabase free, Gemini/Groq/OpenRouter free keys, or GitHub.

## 1. Push the code

The repository is `https://github.com/Afnan-w/PrepPathTest`. Commit and push from the `preppath` folder.

## 2. Vercel (frontend)

1. Log in to Vercel → **Add New** → **Project** → import `Afnan-w/PrepPathTest`.
2. Framework preset: **Vite**. Leave the root directory as the repository root.
3. Build settings:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install` (the default works)
   - Node version: `20` or newer (Vercel's default is fine)
4. Add build-time environment variables (only public values):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_LOCAL_DEMO=false`
5. Deploy. Vercel will give you a URL like `https://preppathtest.vercel.app`.
6. The committed `vercel.json` rewrites unknown paths to `/index.html`, so refreshing `/dashboard` or `/tests` works with React Router.

> Replace `https://preppathtest.vercel.app` below with your real Vercel URL if Vercel assigned a different project name or you use a custom domain.

> If you leave Supabase variables empty, the site works as a local demo on each visitor's device.

## 3. Supabase (database, auth, storage, edge functions)

1. Create a free project at supabase.com.
2. SQL Editor → **New query** → paste the entire contents of `supabase/migrations/0001_init.sql` → **Run**.
   - This creates `profiles`, `test_attempts`, `mistakes`, `flashcards`, and the other tables, plus Row Level Security policies so users can only read/write their own rows.
   - It is safe to run again: tables use `if not exists` and policies are only created when missing — nothing is dropped or deleted.
   - Confirm it worked in **Table Editor** — you should see `profiles` and `test_attempts`.
3. Authentication → URL Configuration:
   - Site URL: `https://preppathtest.vercel.app`.
   - Redirect URLs: add **both** `https://preppathtest.vercel.app` and `https://preppathtest.vercel.app/**`.
   - For local development also add `http://localhost:5173` and `http://localhost:5173/**`. The `/**` form covers OAuth callbacks and any nested route; the plain URL is useful too, so keep both.
4. Authentication → Providers:
   - Enable **Email**. With **Confirm email** off, signup signs the user in immediately. With it on, the signup screen shows a “check your email” message.
   - Enable **Google** only after adding the callback URL Supabase shows into Google Cloud Console. Supabase stores the Google client secret; never put it in this repo.
5. Storage → create a bucket named `audio` (private) if you want admin-uploaded listening audio.
6. Install the Supabase CLI locally, then:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy ai-proxy
supabase functions deploy process-ai-jobs
supabase functions deploy admin-action
```

7. Put secrets on Supabase (never in the frontend):

```bash
supabase secrets set AI_PROVIDER=gemini
supabase secrets set AI_MODEL=gemini-2.0-flash
supabase secrets set GEMINI_API_KEY=YOUR_FREE_KEY
supabase secrets set GROQ_API_KEY=YOUR_FREE_KEY
supabase secrets set OPENROUTER_API_KEY=YOUR_FREE_KEY
supabase secrets set SUPABASE_URL=https://YOUR-PROJECT.supabase.co
supabase secrets set SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
supabase secrets set AI_DAILY_LIMIT=20
supabase secrets set CRON_SECRET=some-long-random-string
# Optional branding metadata sent to AI providers (defaults shown):
supabase secrets set APP_NAME=PrepPathTest
supabase secrets set PUBLIC_SITE_URL=https://preppathtest.vercel.app
```

The Edge Function names above read these from `Deno.env`. The browser only ever sees the anon key, protected by RLS.

## 4. Queue worker (optional but recommended)

Long feedback jobs are stored in `ai_jobs`. Process them with `pg_cron` in Supabase:

```sql
create extension if not exists pg_cron;
select cron.schedule(
  'preppathtest-ai-jobs',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://YOUR-PROJECT.supabase.co/functions/v1/process-ai-jobs',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret','YOUR_CRON_SECRET'),
    body := '{}'::jsonb
  );
  $$
);
```

Enable the `pg_net` extension first if prompted. If you skip this, the client still processes its local queue when online.

## 5. First admin

After signing up, promote your user in the Supabase SQL editor:

```sql
insert into public.user_roles (user_id, role)
values ('YOUR_AUTH_UID', 'admin')
on conflict (user_id) do update set role = 'admin';
```

Find your UID in Authentication → Users. The admin panel is then available at `/admin`.

## 6. Free AI key setup

- **Google Gemini:** Google AI Studio → Get API key. Free tier includes a generous daily allowance.
- **Groq:** console.groq.com → API keys. Free tier has per-minute request limits.
- **OpenRouter:** openrouter.ai → Keys. Select models marked free.

Set `AI_PROVIDER` to one of `gemini`, `groq`, `openrouter`. The proxy falls back to the other providers if a key is missing or a quota is hit.

## 7. PWA checks

After deployment, open the site on a phone:
- Chrome/Edge: install prompt should appear.
- iOS Safari: Share → Add to Home Screen.
- Turn on airplane mode and open an already-loaded practice page — it should still work.

## 8. Local development with Supabase

```bash
cp .env.example .env
# edit .env with your public Supabase URL + anon key
npm run dev
supabase functions serve
```

Keep all real secrets out of Git. `.env` is gitignored; only `.env.example` is committed.
