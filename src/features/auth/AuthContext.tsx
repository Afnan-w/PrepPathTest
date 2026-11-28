/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthUser } from '../../lib/types';
import { supabase } from '../../lib/supabase/client';
import { uid } from '../../lib/utils';

interface AuthValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  continueAsGuest: () => void;
  claimGuest: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

const localUserKey = 'preppath-user-id';

function readLocalUser(): AuthUser | null {
  const raw = localStorage.getItem('preppath-local-user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!supabase) {
        if (active) setUser(readLocalUser());
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (active) {
        setUser(
          data.session?.user
            ? { id: data.session.user.id, email: data.session.user.email ?? null, isGuest: false }
            : readLocalUser(),
        );
      }
      setLoading(false);
    }
    void init();
    const { data: sub } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          setUser(
            session?.user
              ? { id: session.user.id, email: session.user.email ?? null, isGuest: false }
              : readLocalUser(),
          );
        })
      : { data: { subscription: { unsubscribe: () => undefined } } };
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const persistLocal = useCallback((next: AuthUser | null) => {
    setUser(next);
    localStorage.setItem('preppath-local-user', JSON.stringify(next));
    if (next) localStorage.setItem(localUserKey, next.id);
    else localStorage.removeItem(localUserKey);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        persistLocal({ id: uid('user'), email, isGuest: false });
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    [persistLocal],
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        persistLocal({ id: uid('user'), email, isGuest: false });
        return;
      }
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw new Error(error.message);
    },
    [persistLocal],
  );

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      persistLocal({ id: uid('user'), email: 'demo@preppath.local', isGuest: false });
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/dashboard' },
    });
    if (error) throw new Error(error.message);
  }, [persistLocal]);

  const continueAsGuest = useCallback(() => {
    persistLocal({ id: `guest_${uid('user')}`, email: null, isGuest: true });
  }, [persistLocal]);

  const claimGuest = useCallback(async () => {
    // Local rows are already keyed by the guest id; signing in copies them via repo mirrors.
    if (!supabase) {
      persistLocal({ id: uid('user'), email: 'demo@preppath.local', isGuest: false });
    }
  }, [persistLocal]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    persistLocal(null);
  }, [persistLocal]);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInWithGoogle, continueAsGuest, claimGuest, signOut }),
    [user, loading, signIn, signUp, signInWithGoogle, continueAsGuest, claimGuest, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
