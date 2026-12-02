import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Clock3, Gauge, Play, Sparkles, Star } from 'lucide-react';
import { HeroStudentsArt } from './AnimeArt';

const marqueeItems = [
  'Real exam timing',
  'Instant band estimate',
  'Clear feedback',
  'Free practice',
  'IELTS Academic',
  'Digital SAT',
];

export function Hero() {
  const reduced = useReducedMotion();

  return (
    <section id="top" className="relative overflow-hidden bg-primary pb-10 pt-28 text-white sm:pt-32 lg:pb-16">
      {/* Decorative backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="pp-dots absolute inset-0 text-white/20 opacity-30" />
        <div className="absolute -left-32 -top-24 h-96 w-96 rounded-full border-[28px] border-white/10" />
        <div className="absolute -right-24 top-10 h-[520px] w-[520px] rounded-full bg-primary-dark/70 blur-3xl" />
        <div className="absolute left-[8%] top-[22%] h-3 w-3 rounded-full bg-cream/70" />
        <div className="absolute left-[18%] top-[64%] h-2 w-2 rounded-full bg-cream/50" />
        <div className="absolute bottom-24 left-[42%] hidden h-4 w-4 rotate-12 rounded-xs bg-cream/60 lg:block" />
        <svg
          className="absolute right-[4%] top-[14%] hidden w-40 text-cream/80 lg:block"
          viewBox="0 0 160 60"
          fill="none"
        >
          <path d="M6 36q12-12 24 0q12-12 24 0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M84 20q9-9 18 0q9-9 18 0" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <svg
          aria-hidden="true"
          className="absolute left-[2%] top-[58%] hidden w-44 text-white/10 lg:block"
          viewBox="0 0 180 70"
          fill="currentColor"
        >
          <path d="M34 56c-13 0-23-9-23-21s10-21 23-21c4 0 7 1 10 2C49 7 62 0 76 0c18 0 33 13 35 30 4-2 8-3 12-3 13 0 24 10 24 22s-11 22-24 22H34Z" />
        </svg>
        <svg
          aria-hidden="true"
          className="absolute right-[26%] top-[4%] hidden w-28 text-white/10 xl:block"
          viewBox="0 0 180 70"
          fill="currentColor"
        >
          <path d="M34 56c-13 0-23-9-23-21s10-21 23-21c4 0 7 1 10 2C49 7 62 0 76 0c18 0 33 13 35 30 4-2 8-3 12-3 13 0 24 10 24 22s-11 22-24 22H34Z" />
        </svg>
        <span className="pp-vertical absolute right-3 top-1/2 hidden -translate-y-1/2 font-accent text-[10px] font-bold uppercase tracking-[0.42em] text-cream/50 xl:block">
          Practice · Estimate · Improve
        </span>
        <span className="pp-vertical absolute left-3 top-[38%] hidden -translate-y-1/2 font-accent text-[10px] font-bold uppercase tracking-[0.42em] text-cream/40 xl:block">
          PrepPathTest · 2026
        </span>
        <span className="absolute -bottom-10 left-0 select-none font-display text-[24vw] font-extrabold leading-none tracking-tighter text-white/5">
          PREP
        </span>
      </div>

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          {/* Copy */}
          <div className="relative z-10 min-w-0 max-w-2xl">
            <p className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/25 bg-black/20 px-3.5 py-1.5 font-accent text-[11px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-cream" />
              Free IELTS &amp; Digital SAT practice
            </p>

            <h1
              data-reveal
              className="mt-6 font-display text-5xl font-extrabold leading-[0.86] tracking-[-0.045em] min-[400px]:text-6xl sm:text-7xl lg:text-[6.4rem]"
            >
              <span className="block text-cream sm:inline">PrepPath</span>
              <span className="text-dark">Test</span>
              <span className="ml-2 inline-block align-top text-3xl text-cream/90 sm:text-4xl">✦</span>
            </h1>

            <p className="mt-4 font-secondary text-xl font-bold leading-tight tracking-tight text-cream sm:text-2xl lg:text-[1.75rem]">
              IELTS &amp; Digital SAT Mock Tests
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white sm:text-lg">
              Realistic timed practice, instant band estimates, and feedback that tells you exactly
              what to fix next — so test day feels like just another session.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/tests"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 font-secondary text-sm font-bold text-ink shadow-[0_8px_0_0_#0f0f0f] transition-all duration-150 hover:translate-y-1 hover:bg-white hover:shadow-[0_4px_0_0_#0f0f0f]"
              >
                Start Free Mock Test
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#sample"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-cream/45 px-6 py-3.5 font-secondary text-sm font-bold text-cream transition-colors hover:border-cream hover:bg-cream/10"
              >
                <Play className="h-4 w-4 fill-current" />
                See how it works
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-cream sm:text-sm">
              {['No credit card', 'Guest mode', 'Instant feedback'].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <span className="grid h-4.5 w-4.5 place-items-center rounded-full bg-cream/20">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Character art */}
          <div className="relative z-10 mx-auto w-full min-w-0 max-w-[560px]">
            <div className="relative">
              <div className="pointer-events-none absolute -left-6 top-10 hidden h-24 w-24 rounded-full border-4 border-dashed border-cream/40 sm:block" />
              <div className="pointer-events-none absolute -right-4 bottom-20 hidden h-16 w-16 rounded-2xl bg-cream/15 sm:block" />

              <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] border-[6px] border-cream/25 bg-cream shadow-[0_40px_80px_-30px_rgba(15,15,15,0.55)]">
                <HeroStudentsArt className="block h-auto w-full" />
              </div>

              {/* Floating: real timing */}
              <motion.div
                animate={reduced ? undefined : { y: [0, -7, 0] }}
                transition={reduced ? undefined : { duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -left-2 top-16 z-20 flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream p-3 pr-4 text-ink shadow-lift sm:-left-6 sm:top-24"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
                  <Clock3 className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
                    Real timing
                  </span>
                  <span className="block font-display text-xl font-extrabold leading-none">60:00</span>
                </span>
              </motion.div>

              {/* Floating: band estimate */}
              <motion.div
                animate={reduced ? undefined : { y: [0, 8, 0] }}
                transition={reduced ? undefined : { duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="absolute -right-2 bottom-20 z-20 flex items-center gap-3 rounded-2xl border border-ink/10 bg-dark p-3 pr-4 text-cream shadow-lift sm:-right-5 sm:bottom-24"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/20 text-primary">
                  <Gauge className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-accent text-[9px] font-bold uppercase tracking-[0.16em] text-cream/60">
                    Band estimate
                  </span>
                  <span className="block font-display text-xl font-extrabold leading-none text-cream">7.5</span>
                </span>
              </motion.div>

              {/* Speech bubble */}
              <div className="absolute -right-1 top-8 z-20 hidden rotate-2 rounded-2xl rounded-br-sm bg-cream px-4 py-2.5 font-secondary text-xs font-bold text-ink shadow-card sm:block lg:-right-4 lg:top-12">
                Test day? Bring it.
                <span className="absolute -bottom-2 right-3 h-3 w-3 rotate-45 bg-cream" />
              </div>

              {/* Free sticker */}
              <div className="absolute -bottom-3 left-4 z-20 grid h-20 w-20 rotate-[-8deg] place-items-center rounded-full border-2 border-ink bg-primary text-center text-cream shadow-card sm:left-8 sm:h-24 sm:w-24">
                <span className="font-display text-lg font-extrabold leading-none sm:text-xl">
                  100%
                  <span className="mt-0.5 block font-accent text-[9px] font-bold uppercase tracking-[0.2em] sm:text-[10px]">
                    Free
                  </span>
                </span>
              </div>
            </div>

            {/* Mobile mini highlights */}
            <div className="mt-8 flex snap-x gap-2.5 overflow-x-auto pb-2 pp-scrollbar-hide sm:hidden" aria-label="Highlights">
              <div className="flex min-w-[170px] snap-start items-center gap-2 rounded-2xl border border-white/25 bg-black/20 p-3 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 shrink-0 text-cream" />
                <span className="text-xs font-semibold text-white">Instant band estimate</span>
              </div>
              <div className="flex min-w-[170px] snap-start items-center gap-2 rounded-2xl border border-white/25 bg-black/20 p-3 backdrop-blur-sm">
                <Clock3 className="h-4 w-4 shrink-0 text-cream" />
                <span className="text-xs font-semibold text-white">Real exam timing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Marquee */}
        <div aria-hidden="true" className="relative mt-12 overflow-hidden border-y border-white/20 py-3.5 sm:mt-16">
          <div className="pp-marquee-track flex w-max items-center gap-8 whitespace-nowrap">
            {[...marqueeItems, ...marqueeItems].map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-8 font-secondary text-[11px] font-bold uppercase tracking-[0.3em] text-cream/90 sm:text-xs"
              >
                {item}
                <span className="text-cream/50">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
