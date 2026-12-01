import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { appConfig } from '../../config/app.config';

const links = [
  { href: '#tests', label: 'Mock tests' },
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-4 z-50 px-4 sm:px-6">
      <nav
        aria-label="Primary"
        className={[
          'mx-auto flex max-w-6xl items-center justify-between rounded-[var(--pp-radius-pill)] border px-4 py-2.5 transition duration-300 sm:px-5',
          scrolled
            ? 'border-[var(--pp-line)] bg-[rgba(250,247,242,0.88)] shadow-[var(--pp-shadow-soft)] backdrop-blur-md'
            : 'border-transparent bg-[rgba(250,247,242,0.55)] backdrop-blur-sm',
        ].join(' ')}
      >
        <a href="#top" className="flex items-center gap-2 font-semibold tracking-tight text-[var(--pp-ink)]">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--pp-teal)] text-sm text-white">P</span>
          <span>{appConfig.name}</span>
        </a>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-[var(--pp-muted)] transition hover:text-[var(--pp-ink)]">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/auth" className="rounded-[var(--pp-radius-pill)] px-4 py-2 text-sm text-[var(--pp-ink)] hover:bg-white/70">
            Sign in
          </Link>
          <Link
            to="/tests"
            className="rounded-[var(--pp-radius-pill)] bg-[var(--pp-ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--pp-teal-dark)]"
          >
            Start free test
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full border border-[var(--pp-line)] bg-white/70 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-[24px] border border-[var(--pp-line)] bg-[rgba(250,247,242,0.96)] p-4 shadow-[var(--pp-shadow-soft)] backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 text-sm text-[var(--pp-muted)] hover:bg-white/80 hover:text-[var(--pp-ink)]">
                {l.label}
              </a>
            ))}
            <Link to="/auth" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2 text-sm hover:bg-white/80">
              Sign in
            </Link>
            <Link
              to="/tests"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-[var(--pp-radius-pill)] bg-[var(--pp-ink)] px-4 py-2.5 text-center text-sm font-medium text-white"
            >
              Start free test
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
