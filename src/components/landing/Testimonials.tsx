import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { landingPlaceholders } from '../../data/landing/placeholders';

export function Testimonials() {
  const scroller = useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 360), behavior: 'smooth' });
  };

  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">Learner voices</p>
            <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Built for focused <em className="font-normal italic text-[var(--pp-teal-dark)]">practice sessions.</em>
            </h2>
            <p className="mt-3 text-sm text-[var(--pp-muted)]">Sample testimonials below are placeholders — replace with real, verified learner feedback.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous testimonial" onClick={() => scrollBy(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--pp-line)] bg-white/70 hover:bg-white"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" aria-label="Next testimonial" onClick={() => scrollBy(1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--pp-line)] bg-white/70 hover:bg-white"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>

        <div ref={scroller} className="pp-scrollbar-hide mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2" tabIndex={0} aria-label="Testimonials carousel">
          {landingPlaceholders.testimonials.map((t, i) => (
            <article key={i} className="pp-glass min-w-[280px] max-w-[420px] snap-start rounded-[var(--pp-radius-card)] p-6 sm:min-w-[360px]">
              <Quote className="h-5 w-5 text-[var(--pp-teal)]" />
              <p className="mt-4 text-base leading-relaxed text-[var(--pp-ink)]">“{t.quote}”</p>
              <div className="mt-6 border-t border-[var(--pp-line)] pt-4 text-sm">
                <p className="font-medium text-[var(--pp-ink)]">{t.author}</p>
                <p className="text-[var(--pp-muted)]">{t.role} · {t.score}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
