import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Instagram, Mail } from 'lucide-react';
import { appConfig } from '../../config/app.config';

type FooterLink = { label: string; to?: string; href?: string };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Practice',
    links: [
      { label: 'Mock tests', to: '/tests' },
      { label: 'How it works', href: '#how' },
      { label: 'Sample question', href: '#sample' },
      { label: 'Choose your path', href: '#paths' },
    ],
  },
  {
    title: 'Exams',
    links: [
      { label: 'IELTS guide', to: '/help/ielts' },
      { label: 'Digital SAT guide', to: '/help/sat' },
      { label: 'Start as guest', to: '/auth' },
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

export function LandingFooter() {
  return (
    <footer className="relative mt-4 overflow-hidden bg-dark px-5 pb-8 pt-14 text-cream sm:px-10 sm:pt-16 lg:px-14">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 left-1/2 w-full -translate-x-1/2 select-none text-center font-display text-[17vw] font-extrabold leading-none tracking-tighter text-cream/[0.04]"
      >
        PrepPathTest
      </span>

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.15fr]">
          <div className="max-w-sm sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5" aria-label={`${appConfig.name} home`}>
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-cream/30 bg-primary font-display text-lg font-extrabold text-white">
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
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary-bright">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) =>
                  link.to ? (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm font-medium text-cream/65 transition-colors hover:text-cream"
                      >
                        {link.label}
                      </a>
                    </li>
                  ),
                )}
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

        <div className="relative flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {appConfig.name}. Built for focused practice.
          </p>
          <p className="max-w-2xl leading-relaxed">{appConfig.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
