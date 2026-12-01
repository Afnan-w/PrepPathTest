import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { landingPlaceholders } from '../../data/landing/placeholders';

function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.25 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, inView };
}

function Counter({ value, suffix = '', inView }: { value: number; suffix?: string; inView: boolean }) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduced) { setN(value); return; }
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setN(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);
  return <span>{n}{suffix}</span>;
}

export function ScoreDashboardPreview() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const stats = landingPlaceholders.dashboardStats;
  const bars = [
    { label: 'Reading', value: 82, color: 'bg-[var(--pp-teal)]' },
    { label: 'Listening', value: 74, color: 'bg-[#5f9f95]' },
    { label: 'Writing', value: 68, color: 'bg-[#d2b07a]' },
    { label: 'Speaking', value: 71, color: 'bg-[#c98b86]' },
  ];

  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div ref={ref} className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">Progress preview</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            See where you stand, <em className="font-normal italic text-[var(--pp-teal-dark)]">and what&apos;s next.</em>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--pp-muted)] sm:text-lg">
            After practice, you get a clear view of strengths, weak areas, and next steps. No fake promises — just useful feedback.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-[20px] border border-[var(--pp-line)] bg-white/60 p-4">
              <p className="text-xs uppercase tracking-wider text-[var(--pp-muted)]">Accuracy</p>
              <p className="mt-1 pp-serif text-3xl text-[var(--pp-ink)]"><Counter value={stats.accuracy} suffix="%" inView={inView} /></p>
            </div>
            <div className="rounded-[20px] border border-[var(--pp-line)] bg-white/60 p-4">
              <p className="text-xs uppercase tracking-wider text-[var(--pp-muted)]">Minutes</p>
              <p className="mt-1 pp-serif text-3xl text-[var(--pp-ink)]"><Counter value={stats.minutesPracticed} inView={inView} /></p>
            </div>
            <div className="rounded-[20px] border border-[var(--pp-line)] bg-white/60 p-4">
              <p className="text-xs uppercase tracking-wider text-[var(--pp-muted)]">Est. band</p>
              <p className="mt-1 pp-serif text-3xl text-[var(--pp-ink)]">{inView ? stats.estimatedBand.toFixed(1) : '0.0'}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-[var(--pp-muted)]">* {landingPlaceholders.sampleDashboardName} — sample preview data, not a real user account.</p>
        </div>

        <div className="pp-glass rounded-[var(--pp-radius-panel)] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[var(--pp-line)] pb-4">
            <div>
              <p className="text-sm font-medium text-[var(--pp-ink)]">{landingPlaceholders.sampleDashboardName}</p>
              <p className="text-xs text-[var(--pp-muted)]">Sample preview</p>
            </div>
            <span className="rounded-[var(--pp-radius-pill)] bg-[var(--pp-teal-soft)] px-3 py-1 text-xs font-medium text-[var(--pp-teal-dark)]">Target {stats.targetBand.toFixed(1)}</span>
          </div>
          <div className="mt-5 space-y-4">
            {bars.map((bar, i) => (
              <div key={bar.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-[var(--pp-ink)]">{bar.label}</span>
                  <span className="text-[var(--pp-muted)]">{bar.value}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[rgba(20,32,30,0.08)]">
                  <motion.div
                    className={`h-2.5 rounded-full ${bar.color}`}
                    initial={{ width: 0 }}
                    animate={inView ? { width: `${bar.value}%` } : { width: 0 }}
                    transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : i * 0.08, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-[20px] bg-[var(--pp-cream-deep)] p-4 text-sm text-[var(--pp-muted)]">
            <span className="font-medium text-[var(--pp-ink)]">Next step: </span>
            Review 3 reading inference mistakes and retry a timed drill. {/* PLACEHOLDER suggestion */}
          </div>
        </div>
      </div>
    </section>
  );
}
