import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { appConfig } from '../../config/app.config';

export function FinalCTA() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[var(--pp-radius-panel)] bg-[linear-gradient(135deg,var(--pp-teal-dark),var(--pp-teal))] px-6 py-12 text-white sm:px-10 sm:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Ready when you are</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Start practicing for <em className="font-normal italic text-white/90">the real thing.</em>
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
            Take a free mock test, review your mistakes, and build confidence before exam day.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/tests" className="inline-flex items-center justify-center gap-2 rounded-[var(--pp-radius-pill)] bg-white px-6 py-3.5 text-sm font-medium text-[var(--pp-teal-dark)] transition hover:bg-[var(--pp-cream)]">
              Start free test <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/auth" className="inline-flex items-center justify-center rounded-[var(--pp-radius-pill)] border border-white/30 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10">
              Create account
            </Link>
          </div>
          <p className="mt-6 text-xs text-white/70">{appConfig.disclaimer}</p>
        </div>
      </div>
    </section>
  );
}
