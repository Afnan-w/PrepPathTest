import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock3, FileText } from 'lucide-react';
import { landingExamCards, landingMockTests, type LandingExamFilter } from '../../data/landing/mockTests';

const filters: LandingExamFilter[] = ['All', 'IELTS', 'SAT', 'Reading', 'Listening', 'Math'];

export function ExamFilterGrid() {
  const [active, setActive] = useState<LandingExamFilter>('All');

  const filtered = useMemo(() => {
    if (active === 'All') return landingMockTests;
    return landingMockTests.filter((t) => t.tags.includes(active));
  }, [active]);

  return (
    <section id="tests" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">Mock test library</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Choose a test. <em className="font-normal italic text-[var(--pp-teal-dark)]">Start practicing.</em>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--pp-muted)] sm:text-lg">
            Real PrepPathTest content with exam-style timing. Pick a full mock, section test, or drill.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filter mock tests">
          {filters.map((f) => {
            const selected = f === active;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setActive(f)}
                aria-pressed={selected}
                className={[
                  'rounded-[var(--pp-radius-pill)] px-4 py-2 text-sm font-medium transition',
                  selected
                    ? 'bg-[var(--pp-ink)] text-white'
                    : 'border border-[var(--pp-line)] bg-white/60 text-[var(--pp-muted)] hover:bg-white hover:text-[var(--pp-ink)]',
                ].join(' ')}
              >
                {f}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((test, i) => (
            <motion.article
              key={test.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.04, 0.2) }}
              className="pp-glass group flex flex-col rounded-[var(--pp-radius-card)] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-[var(--pp-radius-pill)] bg-[var(--pp-teal-soft)] px-3 py-1 text-xs font-medium text-[var(--pp-teal-dark)]">
                  {test.section}
                </span>
                <span className="text-xs text-[var(--pp-muted)]">{test.difficulty}</span>
              </div>
              <h3 className="mt-4 text-2xl leading-tight tracking-tight text-[var(--pp-ink)]">{test.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--pp-muted)]">{test.description}</p>
              <div className="mt-5 flex items-center gap-4 text-xs text-[var(--pp-muted)]">
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {test.durationMinutes} min</span>
                <span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> {test.questionsCount} questions</span>
              </div>
              <Link
                to={test.route}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-[var(--pp-radius-pill)] bg-[var(--pp-ink)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--pp-teal-dark)]"
              >
                Start test <ArrowRight className="h-4 w-4" />
              </Link>
              {/* TODO: if a landing card is not mapped to a real test, route to /tests and mark isMapped false. */}
            </motion.article>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {landingExamCards.map((card) => (
            <Link
              key={card.key}
              to={card.route}
              className="rounded-[var(--pp-radius-card)] border border-[var(--pp-line)] bg-white/45 p-5 transition hover:bg-white/70"
            >
              <p className="text-sm font-semibold text-[var(--pp-ink)]">{card.title} guide</p>
              <p className="mt-1 text-sm text-[var(--pp-muted)]">{card.body}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
