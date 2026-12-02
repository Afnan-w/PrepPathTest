import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, LineChart, PlayCircle } from 'lucide-react';

const steps = [
  {
    icon: PlayCircle,
    title: 'Pick a real mock test',
    body: 'Choose IELTS or Digital SAT, then start a full mock, a section test, or a quick drill.',
  },
  {
    icon: ClipboardCheck,
    title: 'Practice with timing',
    body: 'Answer in a calm, exam-style interface with realistic pacing and clear question navigation.',
  },
  {
    icon: LineChart,
    title: 'Review and improve',
    body: 'Check results, understand every mistake, and focus your next session where it matters most.',
  },
];

export function HowItWorks() {
  return (
    <section id="how" aria-labelledby="how-title" className="relative px-5 py-16 sm:px-10 sm:py-24 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl" data-reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
              How it works
            </p>
            <h2
              id="how-title"
              className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl"
            >
              Three steps. <span className="text-primary">Zero friction.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              No setup maze. No 40-minute onboarding. Open a test and get into focused practice.
            </p>
          </div>
          <Link
            to="/tests"
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border-2 border-ink bg-transparent px-5 py-3 font-secondary text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-cream sm:self-auto"
          >
            Browse mock tests
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="relative mt-11 grid gap-4 md:grid-cols-3">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-[52px] hidden border-t-2 border-dashed border-primary/25 md:block"
          />
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article
                key={step.title}
                className="group relative rounded-[1.5rem] border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl bg-dark text-cream transition-colors duration-300 group-hover:bg-primary">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span aria-hidden="true" className="font-display text-5xl font-extrabold leading-none tracking-tight text-cream-deep">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold leading-tight tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
