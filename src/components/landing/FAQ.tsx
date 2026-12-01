import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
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
    <section id="faq" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">FAQ</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Questions, <em className="font-normal italic text-[var(--pp-teal-dark)]">answered.</em>
          </h2>
        </div>
        <div className="mt-10 space-y-3">
          {faqs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="rounded-[20px] border border-[var(--pp-line)] bg-white/55">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span className="text-sm font-medium text-[var(--pp-ink)] sm:text-base">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--pp-muted)] transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-5 pb-5 text-sm leading-relaxed text-[var(--pp-muted)]">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
