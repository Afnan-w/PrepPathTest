import { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Github, Instagram, LogOut, Mail, Menu, Moon, Sun } from 'lucide-react';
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
      className="h-8 w-8 px-0 text-cream/70 hover:bg-white/10 hover:text-cream sm:h-9 sm:w-9"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

function AuthChip() {
  const { user, signOut } = useAuth();
  if (!user) {
    return (
      <Link
        to="/auth"
        className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-primary-dark sm:px-3.5 sm:text-xs"
      >
        Sign in
      </Link>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <Badge
        tone={user.isGuest ? 'amber' : 'brand'}
        className="max-w-20 truncate text-[10px] sm:max-w-40 sm:text-[11px]"
      >
        {user.isGuest ? 'Guest' : (user.email ?? 'Member').split('@')[0]}
      </Badge>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => void signOut()}
        aria-label="Sign out"
        className="h-8 w-8 px-0 text-cream/70 hover:bg-white/10 hover:text-cream sm:h-9 sm:w-auto sm:px-3"
      >
        <LogOut className="h-4 w-4 sm:hidden" />
        <span className="hidden sm:inline">Sign out</span>
      </Button>
    </div>
  );
}

function CookieNotice() {
  const { cookieConsent, setCookieConsent } = useAppStore();
  if (cookieConsent) return null;
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 p-3 shadow-lift backdrop-blur dark:border-white/10 dark:bg-dark-soft/95"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted dark:text-cream/65">
          We only use essential storage for login, progress and preferences. No ad cookies.{' '}
          <Link className="font-semibold text-brand-700 underline dark:text-brand-300" to="/cookies">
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

const footerColumns = [
  {
    title: 'Practice',
    links: [
      { label: 'Mock tests', to: '/tests' },
      { label: 'Trainer', to: '/trainer' },
      { label: 'Mistake notebook', to: '/notebook' },
      { label: 'Writing feedback', to: '/writing' },
    ],
  },
  {
    title: 'Exams',
    links: [
      { label: 'IELTS guide', to: '/help/ielts' },
      { label: 'Digital SAT guide', to: '/help/sat' },
      { label: 'Dashboard', to: '/dashboard' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
      { label: 'Cookies', to: '/cookies' },
    ],
  },
];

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
    <div className="flex min-h-screen flex-col bg-cream text-ink dark:bg-dark dark:text-cream">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-dark/95 text-cream backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 font-display text-sm font-extrabold tracking-tight sm:gap-2.5 sm:text-base"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-extrabold text-white sm:h-8 sm:w-8 sm:text-sm">
              P
            </span>
            <span className="hidden min-[380px]:inline">{appConfig.name}</span>
          </Link>
          <nav aria-label="Main navigation" className="ml-4 hidden flex-1 items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3 py-1.5 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-cream/65 hover:bg-white/10 hover:text-cream',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <label htmlFor="language-select" className="sr-only">
              Language
            </label>
            <select
              id="language-select"
              defaultValue={localStorage.getItem('preppath-lang') ?? 'en'}
              onChange={(event) => setLanguage(event.target.value)}
              className="rounded-full border border-white/15 bg-white/5 px-2 py-1.5 text-[11px] text-cream outline-hidden transition-colors hover:bg-white/10 sm:px-2.5 sm:text-xs"
            >
              <option className="bg-dark text-cream" value="en">
                EN
              </option>
              <option className="bg-dark text-cream" value="bn">
                বাং
              </option>
              <option className="bg-dark text-cream" value="ar">
                ع
              </option>
            </select>
            <ThemeToggle />
            <AuthChip />
            <Link to="/admin" className="hidden sm:block" aria-label="Admin area">
              <Button
                variant="ghost"
                size="sm"
                className="text-cream/70 hover:bg-white/10 hover:text-cream"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
        <nav aria-label="Mobile navigation" className="flex gap-1.5 overflow-x-auto px-3 pb-2.5 sm:px-6 lg:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  isActive
                    ? 'bg-primary text-white'
                    : 'bg-white/10 text-cream/75 hover:bg-white/15 hover:text-cream',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-24 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="relative overflow-hidden bg-dark px-5 pb-8 pt-14 text-cream sm:px-8 lg:px-10">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 left-1/2 w-full -translate-x-1/2 select-none text-center font-display text-[14vw] font-extrabold leading-none tracking-tighter text-cream/[0.04]"
        >
          {appConfig.name}
        </span>
        <div className="relative mx-auto max-w-6xl">
          <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.1fr]">
            <div className="max-w-sm sm:col-span-2 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2.5" aria-label={`${appConfig.name} home`}>
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-cream/25 bg-primary font-display text-lg font-extrabold text-white">
                  P
                </span>
                <span className="font-display text-xl font-extrabold tracking-tight">{appConfig.name}</span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-cream/60">{appConfig.description}</p>
              <a
                href={appConfig.links.github}
                target="_blank"
                rel="noreferrer"
                className="group mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-cream/80 transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                Open source on GitHub
              </a>
            </div>

            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary-bright">
                  {column.title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <nav aria-label="Connect">
              <p className="font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary-bright">
                Connect
              </p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href={appConfig.links.email}
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary-bright transition-colors group-hover:text-cream" />
                    Email me
                  </a>
                </li>
                <li>
                  <a
                    href={appConfig.links.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-primary-bright transition-colors group-hover:text-cream" />
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href={appConfig.links.githubProfile}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                  >
                    <Github className="h-4 w-4 shrink-0 text-primary-bright transition-colors group-hover:text-cream" />
                    GitHub
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="relative flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {appConfig.name}. Built for focused practice.
            </p>
            <p className="max-w-xl leading-relaxed">{appConfig.disclaimer}</p>
          </div>
        </div>
      </footer>
      <CookieNotice />
    </div>
  );
}
