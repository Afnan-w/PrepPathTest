import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { appConfig } from '../../config/app.config';

const links = [
  { href: '#tests', label: 'Mock tests' },
  { href: '#why', label: 'Why us' },
  { href: '#paths', label: 'Paths' },
  { href: '#how', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-5">
      <nav
        aria-label="Primary"
        className={[
          'mx-auto flex max-w-[1500px] items-center justify-between gap-3 rounded-full border border-ink/10 bg-cream/95 px-3 py-2.5 backdrop-blur-md transition-all duration-300 sm:px-4',
          scrolled ? 'shadow-lift' : 'shadow-card',
        ].join(' ')}
      >
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5 rounded-full pl-0.5 pr-2"
          aria-label={`${appConfig.name} home`}
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-primary font-display text-lg font-extrabold leading-none text-white transition-transform duration-300 group-hover:-rotate-6">
            P
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.15rem] font-extrabold tracking-tight text-ink">
              {appConfig.name}
            </span>
            <span className="mt-1 hidden font-accent text-[9px] font-bold uppercase tracking-[0.24em] text-muted sm:block">
              IELTS &amp; Digital SAT
            </span>
          </span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-ink/70 transition-colors hover:bg-ink/5 hover:text-primary xl:px-4"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          <Link
            to="/auth"
            className="rounded-full px-4 py-2.5 text-sm font-semibold text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            Sign in
          </Link>
          <Link
            to="/tests"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-dark"
          >
            Start free test
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-ink text-cream transition-colors hover:bg-primary hover:border-primary lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="landing-mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </nav>

      {open && (
        <div
          id="landing-mobile-menu"
          className="mx-auto mt-2 max-w-[1500px] rounded-[1.75rem] border border-ink/10 bg-cream p-3 shadow-lift lg:hidden"
        >
          <div className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-ink/75 transition-colors hover:bg-primary-soft hover:text-primary-dark"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-3">
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="rounded-full border border-ink/15 px-4 py-3 text-center text-sm font-bold text-ink transition-colors hover:bg-ink/5"
              >
                Sign in
              </Link>
              <Link
                to="/tests"
                onClick={() => setOpen(false)}
                className="rounded-full bg-primary px-4 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-dark"
              >
                Start free
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
