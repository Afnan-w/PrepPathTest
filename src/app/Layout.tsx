import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Github, Menu, Moon, Sun } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { useAppStore } from '../store/useAppStore';
import { setLanguage } from '../lib/i18n';
import { processAiQueue } from '../lib/ai';
import { repo } from '../lib/db/repo';
import { useAuth } from '../features/auth/AuthContext';
import { Badge, Button } from '../components/ui';
import { cn } from '../lib/utils';

function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function AuthChip() {
  const { user, signOut } = useAuth();
  if (!user) {
    return (
      <Link to="/auth" className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white">
        Sign in
      </Link>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Badge tone={user.isGuest ? 'amber' : 'brand'}>
        {user.isGuest ? 'Guest' : (user.email ?? 'Member').split('@')[0]}
      </Badge>
      <Button variant="ghost" size="sm" onClick={() => void signOut()}>
        Sign out
      </Button>
    </div>
  );
}

function CookieNotice() {
  const { cookieConsent, setCookieConsent } = useAppStore();
  if (cookieConsent) return null;
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-slate-600 dark:text-slate-300">
          We only use essential storage for login, progress and preferences. No ad cookies.{' '}
          <Link className="underline" to="/cookies">
            Learn more
          </Link>
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCookieConsent('declined')}>
            Essential only
          </Button>
          <Button size="sm" onClick={() => setCookieConsent('accepted')}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Layout() {
  const { t } = useTranslation();
  useEffect(() => {
    void repo.clearExpiredCache();
    void processAiQueue();
  }, []);

  const navItems = [
    { to: '/dashboard', label: t('nav.dashboard') },
    { to: '/tests', label: t('nav.tests') },
    { to: '/trainer', label: t('nav.trainer') },
    { to: '/notebook', label: t('nav.notebook') },
    { to: '/writing', label: t('nav.writing') },
    { to: '/speaking', label: t('nav.speaking') },
    { to: '/tutor', label: t('nav.tutor') },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-700 text-white">
              <BookOpen className="h-4 w-4" />
            </span>
            {appConfig.name}
          </Link>
          <nav aria-label="Main navigation" className="ml-4 hidden flex-1 items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-2.5 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                    isActive && 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-200',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <label htmlFor="language-select" className="sr-only">
              Language
            </label>
            <select
              id="language-select"
              defaultValue={localStorage.getItem('preppath-lang') ?? 'en'}
              onChange={(event) => setLanguage(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="en">EN</option>
              <option value="bn">বাং</option>
              <option value="ar">ع</option>
            </select>
            <ThemeToggle />
            <AuthChip />
            <Link to="/admin" className="hidden sm:block" aria-label="Admin area">
              <Button variant="ghost" size="sm">
                <Menu className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-3 py-1 text-xs',
                  isActive
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-24">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl space-y-3 px-4 text-sm text-slate-600 dark:text-slate-400">
          <p className="font-semibold text-slate-800 dark:text-slate-200">{appConfig.name}</p>
          <p>{appConfig.disclaimer}</p>
          <div className="flex flex-wrap gap-4">
            <Link className="underline" to="/help/ielts">IELTS help</Link>
            <Link className="underline" to="/help/sat">SAT help</Link>
            <Link className="underline" to="/privacy">Privacy</Link>
            <Link className="underline" to="/terms">Terms</Link>
            <Link className="underline" to="/cookies">Cookies</Link>
            <a className="inline-flex items-center gap-1 underline" href={appConfig.links.github} target="_blank" rel="noreferrer">
              <Github className="h-3.5 w-3.5" /> GitHub
            </a>
          </div>
          <p className="text-xs">AI can be wrong. Always verify feedback with official criteria.</p>
        </div>
      </footer>
      <CookieNotice />
    </div>
  );
}
