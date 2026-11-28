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
import { claimGuestProgress, pullRemote } from '../../lib/db/remote';
import { appConfig } from '../../config/app.config';
import { uid } from '../../lib/utils';

interface AuthValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  /** Returns true when Supabase requires the user to confirm their email first. */
  signUp: (email: string, password: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
}

interface SessionUser {
  id: string;
  email?: string | null;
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

function readGuestId(): string | null {
  const local = readLocalUser();
  return local?.isGuest ? local.id : null;
}

function sessionUserToAuthUser(user: SessionUser): AuthUser {
  return { id: user.id, email: user.email ?? null, isGuest: false };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const persistLocal = useCallback((next: AuthUser | null) => {
    setUser(next);
    localStorage.setItem('preppath-local-user', JSON.stringify(next));
    if (next) localStorage.setItem(localUserKey, next.id);
    else localStorage.removeItem(localUserKey);
  }, []);

  const adoptGuest = useCallback(
    async (guestId: string | null, account: SessionUser) => {
      if (!guestId || guestId === account.id) {
        persistLocal(sessionUserToAuthUser(account));
        return;
      }
      try {
        await claimGuestProgress(guestId, account.id);
        await pullRemote(account.id);
      } catch (error) {
        console.warn(`[${appConfig.name}] account sync failed`, error);
      }
      persistLocal(sessionUserToAuthUser(account));
    },
    [persistLocal],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      if (!supabase) {
        if (active) setUser(readLocalUser());
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const guestId = readGuestId();
      const account = data.session?.user;
      if (!active) return;
      if (account) void adoptGuest(guestId, account);
      else setUser(readLocalUser());
      setLoading(false);
    }
    void init();

    const { data: sub } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          const account = session?.user;
          if (account) {
            void adoptGuest(readGuestId(), account);
            setUser(sessionUserToAuthUser(account));
          } else {
            setUser(readLocalUser());
          }
        })
      : { data: { subscription: { unsubscribe: () => undefined } } };
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [adoptGuest]);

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
    async (email: string, password: string): Promise<boolean> => {
      if (!supabase) {
        persistLocal({ id: uid('user'), email, isGuest: false });
        return false;
      }
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw new Error(error.message);
      return !data.session;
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
    if (supabase) void supabase.auth.signOut();
    persistLocal({ id: `guest_${uid('user')}`, email: null, isGuest: true });
  }, [persistLocal]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    persistLocal(null);
  }, [persistLocal]);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signInWithGoogle, continueAsGuest, signOut }),
    [user, loading, signIn, signUp, signInWithGoogle, continueAsGuest, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
