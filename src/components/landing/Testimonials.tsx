import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { landingPlaceholders } from '../../data/landing/placeholders';

export function Testimonials() {
  const scroller = useRef<HTMLDivElement | null>(null);
  const scrollBy = (direction: number) => {
    const element = scroller.current;
    if (!element) return;
    element.scrollBy({ left: direction * Math.min(element.clientWidth * 0.85, 380), behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="voices-title" className="px-3 py-14 sm:px-5 sm:py-16">
      <div className="rounded-[2rem] bg-cream-deep px-5 py-12 sm:rounded-[2.5rem] sm:px-10 sm:py-16 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
                Learner voices
              </p>
              <h2
                id="voices-title"
                className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl"
              >
                Built for focused <span className="text-primary">practice sessions.</span>
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
                Sample testimonials below are placeholders — replace them with real, verified learner
                feedback before launch.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => scrollBy(-1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white text-ink transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => scrollBy(1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 bg-white text-ink transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          <div
            ref={scroller}
            className="pp-scrollbar-hide mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
            tabIndex={0}
            aria-label="Testimonials carousel"
          >
            {landingPlaceholders.testimonials.map((testimonial, index) => (
              <article
                key={index}
                className="min-w-[285px] max-w-[420px] snap-start rounded-[1.5rem] border border-line bg-white p-6 shadow-card transition-colors hover:border-primary/30 sm:min-w-[360px]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary">
                  <Quote className="h-4.5 w-4.5 fill-current" />
                </span>
                <p className="mt-5 font-secondary text-lg font-semibold leading-relaxed text-ink">
                  “{testimonial.quote}”
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-dark font-display text-xs font-extrabold text-cream">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <div className="text-sm">
                    <p className="font-bold text-ink">{testimonial.author}</p>
                    <p className="text-xs text-muted">
                      {testimonial.role} · {testimonial.score}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
