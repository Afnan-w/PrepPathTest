# PrepPathTest

Free, open-source IELTS and SAT mock-test trainer with realistic timing and detailed feedback.

> PrepPathTest is not affiliated with IELTS, the British Council, IDP, Cambridge, College Board, or the SAT. Scores are estimates. AI can be wrong.

## Quick start

```bash
npm install
npm run gen:icons     # creates PWA PNG icons
npm run dev           # http://localhost:5173
```

The app runs in **local demo mode** with no environment variables. Guest progress, tests, feedback, notebook and AI mock feedback all work offline using IndexedDB.

To connect a free Supabase backend:

```bash
cp .env.example .env
# fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

Then apply `supabase/migrations/0001_init.sql` in the Supabase SQL editor and deploy the Edge Functions. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and production build |
| `npm run lint` | ESLint |
| `npm run test` | Vitest |
| `npm run gen:icons` | Generate PWA icons |
| `npm run preview` | Preview production build |

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind CSS v4
- **Hosting:** Cloudflare Pages free tier (static PWA)
- **Backend:** Supabase free tier — Postgres, Auth, Storage, RLS, Edge Functions
- **AI:** provider-agnostic layer (Gemini / Groq / OpenRouter) behind a Supabase Edge Function, with cache, daily rate limits and queued jobs
- **Speaking:** browser Web Speech API, no paid speech service
- **Offline:** Workbox PWA + Dexie/IndexedDB local-first repository
- **Testing:** Vitest + Testing Library, GitHub Actions CI

## Brand config

The app name lives in one file: `src/config/app.config.ts`. Change `appName` there to rename the app everywhere (UI strings, document title/meta, i18n templates and the PWA manifest). Internal storage keys and the GitHub repository URL are intentionally unchanged.

## Content policy

All questions, passages and prompts in `src/content/seed/` are original. No official IELTS, SAT, Cambridge, British Council, IDP or College Board material is copied. New AI-generated questions are saved as drafts and must pass draft → review → approve → publish in the admin panel.

## Phases completed

1. Setup, config, auth, onboarding, dashboard shell, landing/legal pages, dark mode, i18n.
2. Original question bank, test engine (timer, navigator, flags, strikethrough, autosave), IELTS Reading/Listening and adaptive SAT RW/Math.
3. Results/feedback reports, IELTS band rounding, SAT score estimates, progress charts, mistake notebook, SRS flashcards.
4. Writing and Speaking AI evaluation with caching, rate limits and queue fallback.
5. General Trainer and adaptive Personalized Trainer with 7-day plans.
6. Protected admin panel, AI question generator and review workflow.
7. PWA, accessibility, SEO, deployment guide and free-tier documentation.

## Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/FREE_TIER_LIMITS.md](docs/FREE_TIER_LIMITS.md).
