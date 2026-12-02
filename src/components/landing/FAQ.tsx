import { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { appConfig } from '../../config/app.config';

const faqs = [
  {
    q: 'Is PrepPathTest free?',
    a: 'Yes. The project is designed to run on free tiers. Some optional AI features may have provider limits, and the app falls back gracefully when limits are reached.',
  },
  {
    q: 'Are the scores official?',
    a: `No. ${appConfig.name} is not affiliated with IELTS, British Council, IDP, Cambridge, College Board, or SAT. Scores shown are estimates for practice only.`,
  },
  {
    q: 'Can I practice without creating an account?',
    a: 'Yes. You can use guest mode and start practicing. Creating an account lets you sync progress across devices when cloud sync is configured.',
  },
  {
    q: 'Does it work on mobile?',
    a: 'Yes. The interface is responsive and designed mobile-first, so you can practice on phones, tablets, and desktops.',
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="px-5 py-16 sm:px-10 sm:py-24 lg:px-14">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
            FAQ
          </p>
          <h2
            id="faq-title"
            className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl"
          >
            Questions, <span className="text-primary">answered.</span>
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-muted">
            The short version: it&apos;s free, the scores are estimates, and you can start without an
            account.
          </p>

          <div className="mt-7 overflow-hidden rounded-[1.5rem] bg-dark p-5 text-cream">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-white">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <p className="mt-4 font-secondary text-lg font-bold leading-snug">
              No account needed to try it.
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-cream/60">
              Open a mock test in guest mode and see the whole flow for yourself.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <div
                key={item.q}
                className={[
                  'overflow-hidden rounded-[1.25rem] border bg-white transition-all duration-300',
                  isOpen ? 'border-primary/35 shadow-card' : 'border-line shadow-xs hover:border-ink/20',
                ].join(' ')}
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  id={`faq-question-${index}`}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span className="font-secondary text-base font-bold text-ink">{item.q}</span>
                  <span
                    className={[
                      'grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-300',
                      isOpen ? 'rotate-180 bg-primary text-white' : 'bg-cream-deep text-ink',
                    ].join(' ')}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div
                    id={`faq-answer-${index}`}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    className="border-t border-line/70 px-5 pb-5 pt-4 text-sm leading-relaxed text-muted sm:px-6"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
