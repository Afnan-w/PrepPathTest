import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Gift, ListChecks, Gauge } from 'lucide-react';

const features = [
  {
    number: '01',
    icon: Clock3,
    title: 'Real Exam Timing',
    body: 'Section timers, realistic pacing, and a clean question navigator that mirrors the pressure of test day.',
  },
  {
    number: '02',
    icon: Gauge,
    title: 'Instant Band Estimate',
    body: 'Finish a section and see an estimated band or score range right away — no waiting and no guesswork.',
  },
  {
    number: '03',
    icon: ListChecks,
    title: 'Clear Feedback',
    body: 'Accuracy by topic, time per question, and a short list of exactly what to review after every attempt.',
  },
  {
    number: '04',
    icon: Gift,
    title: 'Free Practice',
    body: 'Guest mode, no paywall, no credit card. Open a mock test and start practicing in seconds.',
  },
];

export function WhyChooseUs() {
  return (
    <section
      id="why"
      aria-labelledby="why-title"
      className="relative m-3 overflow-hidden rounded-[2rem] bg-dark px-5 py-16 text-cream sm:m-5 sm:rounded-[2.5rem] sm:px-10 sm:py-20 lg:px-14"
    >
      <span id="features" className="sr-only" aria-hidden="true" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="pp-dots absolute -right-10 top-0 h-80 w-80 text-cream/20 opacity-20" />
        <div className="pp-grid-lines absolute inset-0 text-cream/10 opacity-10" />
        <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <span className="absolute -right-4 top-1/2 hidden -translate-y-1/2 font-display text-[150px] font-extrabold leading-none text-cream/[0.03] xl:block">
          WHY
        </span>
      </div>

      <div className="relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
        <div className="max-w-md lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex items-center gap-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.24em] text-primary-bright">
            <span className="h-px w-8 bg-primary" />
            Why choose us
          </p>
          <h2
            id="why-title"
            className="mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight sm:text-5xl xl:text-6xl"
          >
            Built to make test day feel <span className="text-primary">easy.</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-cream/65 sm:text-lg">
            Everything here exists for one reason: focused, realistic practice that turns nerves into
            confidence. No clutter, no fake promises.
          </p>
          <Link
            to="/tests"
            className="group mt-7 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-secondary text-sm font-bold text-ink transition-colors hover:bg-primary hover:text-white"
          >
            Start a free mock
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <p className="mt-4 font-accent text-[10px] font-bold uppercase tracking-[0.2em] text-cream/60">
            2 exams · 1 clear path · Free forever
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.number}
                className="group relative flex flex-col rounded-card border border-white/10 bg-white/[0.045] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-white/[0.07]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                    <Icon className="h-5.5 w-5.5" />
                  </span>
                  <span className="font-accent text-sm font-bold tracking-[0.2em] text-cream/55">
                    {feature.number}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-[1.4rem] font-bold leading-tight tracking-tight text-cream">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-cream/60">{feature.body}</p>
                <span className="mt-5 h-1 w-10 rounded-full bg-primary/60 transition-all duration-300 group-hover:w-16 group-hover:bg-primary" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
