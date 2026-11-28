const raw = import.meta.env;

const hasSupabase = Boolean(raw.VITE_SUPABASE_URL && raw.VITE_SUPABASE_ANON_KEY);

export const envConfig = {
  supabaseUrl: String(raw.VITE_SUPABASE_URL ?? ''),
  supabaseAnonKey: String(raw.VITE_SUPABASE_ANON_KEY ?? ''),
  localDemo: raw.VITE_LOCAL_DEMO === 'true' || !hasSupabase,
  aiCallsPerDay: Number(raw.VITE_AI_DAILY_LIMIT ?? 20),
} as const;

export const isSupabaseConfigured = !envConfig.localDemo;
