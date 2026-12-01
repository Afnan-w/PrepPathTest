import { Link } from 'react-router-dom';
import { appConfig } from '../../config/app.config';

export function LandingFooter() {
  return (
    <footer className="px-4 pb-10 pt-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 border-t border-[var(--pp-line)] pt-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 font-semibold text-[var(--pp-ink)]">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--pp-teal)] text-sm text-white">P</span>
            <span>{appConfig.name}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--pp-muted)]">{appConfig.description}</p>
          <p className="mt-2 text-xs text-[var(--pp-muted)]">{appConfig.disclaimer}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--pp-muted)]">
          <Link to="/tests" className="hover:text-[var(--pp-ink)]">Mock tests</Link>
          <Link to="/help/ielts" className="hover:text-[var(--pp-ink)]">IELTS</Link>
          <Link to="/help/sat" className="hover:text-[var(--pp-ink)]">SAT</Link>
          <Link to="/legal/privacy" className="hover:text-[var(--pp-ink)]">Privacy</Link>
          <Link to="/legal/terms" className="hover:text-[var(--pp-ink)]">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
