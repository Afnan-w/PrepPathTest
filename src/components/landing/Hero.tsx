import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Play, Star } from 'lucide-react';

const floatCards = [
  { title: 'Real timing', value: '60:00', note: 'Exam-style countdown', className: 'left-[2%] top-[20%] hidden lg:block', bg: 'bg-white/80' },
  { title: 'Band estimate', value: '7.5', note: 'Sample preview', className: 'right-[3%] top-[24%] hidden lg:block', bg: 'bg-[var(--pp-mint)]/85' },
  { title: 'SAT progress', value: '82%', note: 'Accuracy by topic', className: 'left-[7%] bottom-[18%] hidden xl:block', bg: 'bg-[var(--pp-butter)]/85' },
  { title: 'Trusted practice', value: 'Free', note: 'No credit card', className: 'right-[8%] bottom-[20%] hidden xl:block', bg: 'bg-[var(--pp-lavender)]/85' },
];

export function Hero() {
  const reduced = useReducedMotion();
  const [heroOk, setHeroOk] = useState(true);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 10;
      setOffset({ x, y });
    };
    el.addEventListener('mousemove', onMove);
    return () => el.removeEventListener('mousemove', onMove);
  }, [reduced]);

  return (
    <section ref={ref} id="top" className="relative overflow-hidden px-4 pb-0 pt-28 sm:px-6 sm:pt-32">
      <div className="pp-hero-arc absolute inset-x-0 top-0 h-[680px] opacity-80" />
      <div className="pp-orbit left-1/2 top-[340px] hidden h-[540px] w-[540px] -translate-x-1/2 lg:block" />
      <div className="pp-orbit left-1/2 top-[380px] hidden h-[420px] w-[420px] -translate-x-1/2 border-[rgba(20,32,30,0.12)] lg:block" />

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-4xl text-center" data-reveal>
          <p className="inline-flex items-center gap-2 rounded-[var(--pp-radius-pill)] border border-[var(--pp-line)] bg-white/70 px-4 py-1.5 text-xs font-medium text-[var(--pp-muted)]">
            <Star className="h-3.5 w-3.5 text-[var(--pp-teal)]" /> Free IELTS & Digital SAT practice
          </p>
          <h1 className="mt-6 text-5xl leading-[0.96] tracking-tight text-[var(--pp-ink)] sm:text-6xl lg:text-7xl">
            Practice like
            <span className="block italic font-normal text-[var(--pp-teal-dark)]">it&apos;s test day.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--pp-muted)] sm:text-lg">
            Realistic mock tests, calm timing, and clear feedback for IELTS and Digital SAT. Build confidence before the real exam.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/tests"
              className="inline-flex items-center justify-center gap-2 rounded-[var(--pp-radius-pill)] bg-[var(--pp-ink)] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[var(--pp-teal-dark)]"
            >
              Take a free mock test <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#sample"
              className="inline-flex items-center justify-center gap-2 rounded-[var(--pp-radius-pill)] border border-[var(--pp-line)] bg-white/70 px-6 py-3.5 text-sm font-medium text-[var(--pp-ink)] transition hover:bg-white"
            >
              <Play className="h-4 w-4" /> See how it works
            </a>
          </div>
        </div>

        <div className="mt-8 flex snap-x gap-3 overflow-x-auto pb-2 pp-scrollbar-hide lg:hidden" aria-label="Highlights">
          {floatCards.map((c) => (
            <div key={c.title} className={`pp-glass min-w-[220px] snap-start rounded-[20px] p-4 ${c.bg}`}>
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--pp-muted)]">{c.title}</p>
              <p className="mt-1 text-2xl font-semibold text-[var(--pp-ink)]">{c.value}</p>
              <p className="text-sm text-[var(--pp-muted)]">{c.note}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-8 min-h-[320px] sm:mt-10 sm:min-h-[420px] lg:min-h-[560px]">
          {floatCards.map((c, i) => (
            <motion.div
              key={c.title}
              className={`pp-glass absolute z-20 w-52 rounded-[22px] p-4 ${c.className} ${c.bg}`}
              animate={reduced ? undefined : { y: [0, -8, 0], rotate: [0, i % 2 ? 1 : -1, 0] }}
              transition={reduced ? undefined : { duration: 6 + i, repeat: Infinity, ease: 'easeInOut' }}
              style={reduced ? undefined : { transform: `translate(${offset.x * (i % 2 ? -0.35 : 0.35)}px, ${offset.y * 0.25}px)` }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--pp-muted)]">{c.title}</p>
              <p className="mt-1 pp-serif text-3xl text-[var(--pp-ink)]">{c.value}</p>
              <p className="text-sm text-[var(--pp-muted)]">{c.note}</p>
            </motion.div>
          ))}

          <div className="pointer-events-none absolute left-1/2 top-8 z-10 hidden -translate-x-1/2 lg:block" aria-hidden="true">
            <svg width="180" height="180" viewBox="0 0 180 180" className={reduced ? '' : 'animate-[spin_22s_linear_infinite]'}>
              <defs>
                <path id="ppCircle" d="M90,90 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0" />
              </defs>
              <circle cx="90" cy="90" r="74" fill="rgba(255,255,255,0.45)" stroke="rgba(20,32,30,0.1)" />
              <text fontSize="11" letterSpacing="2.3" fill="#0F766E" fontWeight="600">
                <textPath href="#ppCircle">FREE · REAL TIMING · AI FEEDBACK · FREE · REAL TIMING · AI FEEDBACK ·</textPath>
              </text>
            </svg>
          </div>

          <div className="relative z-10 mx-auto max-w-5xl" data-reveal>
            {heroOk ? (
              <img
                src="/hero-students.png"
                alt="Diverse group of happy students holding study materials and smiling"
                className="mx-auto w-full max-w-5xl select-none object-contain drop-shadow-[0_24px_60px_rgba(20,32,30,0.12)]"
                style={{ maxHeight: 560 }}
                loading="eager"
                fetchPriority="high"
                onError={() => setHeroOk(false)}
              />
            ) : (
              <div className="mx-auto flex h-[360px] max-w-5xl items-end justify-center rounded-[32px] border border-dashed border-[var(--pp-line)] bg-white/40 p-8 sm:h-[480px]">
                <div className="text-center text-[var(--pp-muted)]">
                  <p className="pp-serif text-3xl text-[var(--pp-ink)]">Hero image placeholder</p>
                  <p className="mt-2 text-sm">TODO: add /public/hero-students.png (transparent PNG preferred).</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
