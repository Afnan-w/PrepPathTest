import { create } from 'zustand';

type Theme = 'light' | 'dark';

interface AppState {
  theme: Theme;
  cookieConsent: 'accepted' | 'declined' | null;
  toggleTheme: () => void;
  setCookieConsent: (value: 'accepted' | 'declined') => void;
}

function initialTheme(): Theme {
  const stored = localStorage.getItem('preppath-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useAppStore = create<AppState>((set) => ({
  theme: initialTheme(),
  cookieConsent: (localStorage.getItem('preppath-cookie') as AppState['cookieConsent']) ?? null,
  toggleTheme: () =>
    set((state) => {
      const next: Theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('preppath-theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return { theme: next };
    }),
  setCookieConsent: (value) => {
    localStorage.setItem('preppath-cookie', value);
    set({ cookieConsent: value });
  },
}));

export function applyInitialTheme() {
  document.documentElement.classList.toggle('dark', useAppStore.getState().theme === 'dark');
}
