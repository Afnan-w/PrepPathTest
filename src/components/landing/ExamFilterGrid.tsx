import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock3, FileText } from 'lucide-react';
import { landingExamCards, landingMockTests, type LandingExamFilter } from '../../data/landing/mockTests';

const filters: LandingExamFilter[] = ['All', 'IELTS', 'SAT', 'Reading', 'Listening', 'Math'];

export function ExamFilterGrid() {
  const [active, setActive] = useState<LandingExamFilter>('All');

  const filtered = useMemo(() => {
    if (active === 'All') return landingMockTests;
    return landingMockTests.filter((test) => test.tags.includes(active));
  }, [active]);

  return (
    <section id="tests" aria-labelledby="tests-title" className="relative px-5 py-16 sm:px-10 sm:py-24 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl" data-reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
              Mock test library
            </p>
            <h2
              id="tests-title"
              className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl"
            >
              Find your next <span className="text-primary">mock test.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Real PrepPathTest content with exam-style timing. Pick a full mock, a section test, or a
            quick drill — then get straight to work.
          </p>
        </div>

        <div
          className="mt-8 inline-flex max-w-full flex-wrap items-center gap-1 rounded-[1.25rem] border border-line bg-white p-1.5 shadow-xs sm:rounded-full"
          role="group"
          aria-label="Filter mock tests"
        >
          {filters.map((filter) => {
            const selected = filter === active;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActive(filter)}
                aria-pressed={selected}
                className={[
                  'rounded-full px-4 py-2 font-secondary text-xs font-bold transition-colors sm:text-sm',
                  selected
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted hover:bg-cream-deep hover:text-ink',
                ].join(' ')}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((test) => {
            const examLabel = test.exam.startsWith('ielts') ? 'IELTS' : 'Digital SAT';
            return (
              <article
                key={test.id}
                className="group flex flex-col rounded-[1.5rem] border border-line bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.14em] text-primary-dark">
                    {test.section}
                  </span>
                  <span className="rounded-full border border-line px-2.5 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {test.difficulty}
                  </span>
                </div>

                <p className="mt-5 font-accent text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                  {examLabel}
                </p>
                <h3 className="mt-1.5 font-display text-[1.4rem] font-bold leading-tight tracking-tight text-ink">
                  {test.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{test.description}</p>

                <div className="mt-5 flex items-center gap-4 border-t border-line pt-4 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5 text-primary" />
                    {test.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-primary" />
                    {test.questionsCount} questions
                  </span>
                </div>

                <Link
                  to={test.route}
                  className="mt-4 inline-flex items-center justify-between gap-2 rounded-full bg-ink px-4 py-2.5 font-secondary text-sm font-bold text-white transition-colors group-hover:bg-primary"
                >
                  Start test
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {landingExamCards.map((card, index) => (
            <Link
              key={card.key}
              to={card.route}
              className={[
                'group relative overflow-hidden rounded-[1.5rem] border p-6 transition-all duration-300 hover:-translate-y-1',
                index === 0
                  ? 'border-dark bg-dark text-cream'
                  : 'border-primary bg-primary text-white',
              ].join(' ')}
            >
              <div className="relative flex items-start justify-between gap-6">
                <div>
                  <p
                    className={[
                      'font-accent text-[10px] font-bold uppercase tracking-[0.22em]',
                      index === 0 ? 'text-cream/60' : 'text-white',
                    ].join(' ')}
                  >
                    Exam guide
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
                    {card.title}
                  </h3>
                  <p
                    className={[
                      'mt-2 max-w-sm text-sm leading-relaxed',
                      index === 0 ? 'text-cream/75' : 'text-white',
                    ].join(' ')}
                  >
                    {card.body}
                  </p>
                </div>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 transition-colors group-hover:bg-cream group-hover:text-ink">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-12 h-40 w-40 rounded-full border-[20px] border-white/10"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
