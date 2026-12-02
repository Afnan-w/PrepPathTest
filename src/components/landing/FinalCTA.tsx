import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { appConfig } from '../../config/app.config';
import { CtaStudentArt } from './AnimeArt';

export function FinalCTA() {
  return (
    <section aria-labelledby="cta-title" className="px-3 pb-3 pt-4 sm:px-5 sm:pb-5">
      <div className="relative overflow-hidden rounded-[2rem] bg-primary px-5 py-12 text-white sm:rounded-[2.75rem] sm:px-10 sm:py-16 lg:px-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="pp-dots absolute inset-0 text-white/20 opacity-25" />
          <div className="pp-ray absolute -left-40 -top-40 h-[560px] w-[560px] opacity-40" />
          <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full border-[26px] border-white/10" />
          <span className="absolute -bottom-12 left-1/3 select-none font-display text-[18vw] font-extrabold leading-none tracking-tighter text-white/5">
            GO
          </span>
        </div>

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-white backdrop-blur-sm">
              Ready when you are
            </p>
            <h2
              id="cta-title"
              className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.92] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Start practicing for <span className="text-dark">the real thing.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white sm:text-lg">
              Take a free mock test, review your mistakes, and walk into exam day knowing exactly
              what to expect.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/tests"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 font-secondary text-sm font-bold text-ink shadow-[0_8px_0_0_#0f0f0f] transition-all duration-150 hover:translate-y-1 hover:bg-white hover:shadow-[0_4px_0_0_#0f0f0f]"
              >
                Start free test
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center justify-center rounded-full border-2 border-white/45 px-6 py-3.5 font-secondary text-sm font-bold text-white transition-colors hover:border-cream hover:bg-cream/10"
              >
                Create account
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-cream">
              {['No credit card', 'Start in seconds', 'Cancel anytime'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="grid h-4.5 w-4.5 place-items-center rounded-full bg-white/20">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-7 max-w-xl text-[11px] leading-relaxed text-white">{appConfig.disclaimer}</p>
          </div>

          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="absolute inset-x-6 bottom-2 top-10 rotate-[-4deg] rounded-[2rem] border-2 border-cream/25" aria-hidden="true" />
            <div className="relative rotate-[2deg] rounded-[2rem] border-4 border-cream bg-cream p-2 shadow-[0_30px_60px_-20px_rgba(15,15,15,0.6)]">
              <CtaStudentArt className="block h-auto w-full" />
            </div>
            <div className="absolute -right-2 -top-3 rotate-[7deg] rounded-full border-2 border-ink bg-cream px-4 py-2 font-display text-sm font-extrabold text-primary shadow-card sm:-right-4">
              You got this!
            </div>
            <div className="pp-float absolute -bottom-4 -left-2 rotate-[-6deg] rounded-full bg-dark px-4 py-2 font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-cream shadow-lift sm:-left-5">
              100% Free
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
