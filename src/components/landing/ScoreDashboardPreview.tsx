import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Target } from 'lucide-react';
import { landingPlaceholders } from '../../data/landing/placeholders';

function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setInView(true);
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, inView };
}

function Counter({ value, suffix = '', inView }: { value: number; suffix?: string; inView: boolean }) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);
  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function ScoreDashboardPreview() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const stats = landingPlaceholders.dashboardStats;
  const bars = [
    { label: 'Reading', value: 82, color: 'bg-primary' },
    { label: 'Listening', value: 74, color: 'bg-dark' },
    { label: 'Writing', value: 68, color: 'bg-[#E9A23B]' },
    { label: 'Speaking', value: 71, color: 'bg-[#F08A80]' },
  ];

  return (
    <section aria-labelledby="progress-title" className="px-5 py-16 sm:px-10 sm:py-24 lg:px-14">
      <div ref={ref} className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div data-reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
            Progress preview
          </p>
          <h2
            id="progress-title"
            className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl"
          >
            See where you stand — <span className="text-primary">and what&apos;s next.</span>
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            After every session you get a clear view of strengths, weak areas, and the next step.
            No vague scores, no fake promises.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
              <p className="font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-muted">Accuracy</p>
              <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-primary">
                <Counter value={stats.accuracy} suffix="%" inView={inView} />
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
              <p className="font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-muted">Minutes</p>
              <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
                <Counter value={stats.minutesPracticed} inView={inView} />
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-line bg-white p-4 shadow-xs sm:col-span-1">
              <p className="font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-muted">Est. band</p>
              <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink">
                {inView ? stats.estimatedBand.toFixed(1) : '0.0'}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            * {landingPlaceholders.sampleDashboardName} — sample preview data, not a real user account.
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -right-3 -top-3 h-24 w-24 rounded-full border-[12px] border-primary/15 sm:-right-5 sm:-top-5"
          />
          <div className="relative rounded-[1.75rem] border border-line bg-white p-5 shadow-lift sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-dark font-display text-sm font-extrabold text-cream">
                  SL
                </span>
                <div>
                  <p className="font-secondary text-sm font-bold text-ink">{landingPlaceholders.sampleDashboardName}</p>
                  <p className="font-accent text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                    Sample preview
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.12em] text-primary-dark">
                <Target className="h-3.5 w-3.5" />
                {stats.targetBand.toFixed(1)}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {bars.map((bar, barIndex) => (
                <div key={bar.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{bar.label}</span>
                    <span className="font-accent text-xs font-bold text-muted">{bar.value}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-cream-deep">
                    <motion.div
                      className={`h-2.5 rounded-full ${bar.color}`}
                      initial={{ width: 0 }}
                      animate={inView ? { width: `${bar.value}%` } : { width: 0 }}
                      transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : barIndex * 0.08, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-cream-deep p-4 text-sm text-muted">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-white">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
              <p>
                <span className="font-bold text-ink">Next step: </span>
                review 3 reading inference mistakes and retry a timed drill.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
