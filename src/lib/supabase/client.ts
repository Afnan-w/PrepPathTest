import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { envConfig, isSupabaseConfigured } from '../../config/env';

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(envConfig.supabaseUrl, envConfig.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export async function currentUserId(): Promise<string | null> {
  if (!supabase) {
    return localStorage.getItem('preppath-user-id');
  }
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function signOutSupabase() {
  if (supabase) await supabase.auth.signOut();
  localStorage.removeItem('preppath-user-id');
}
