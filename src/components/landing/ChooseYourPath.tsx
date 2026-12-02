import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Check, Headphones, Laptop } from 'lucide-react';

const paths = [
  {
    key: 'ielts',
    eyebrow: 'Academic & General',
    title: 'IELTS',
    body: 'Train every skill with realistic sections and a clear band estimate after each attempt.',
    bullets: ['Listening, Reading, Writing & Speaking', 'Band estimate after every section', 'Timed drills plus full mocks'],
    icon: Headphones,
    route: '/tests',
    cta: 'Start IELTS practice',
    featured: false,
  },
  {
    key: 'sat',
    eyebrow: 'Reading & Writing + Math',
    title: 'Digital SAT',
    body: 'Practice adaptive-style modules with SAT pacing, instant score estimates, and math tools built in.',
    bullets: ['Reading & Writing and Math modules', 'Instant score estimate', 'Built-in calculator & math rendering'],
    icon: Laptop,
    route: '/tests',
    cta: 'Start SAT practice',
    featured: false,
  },
  {
    key: 'full',
    eyebrow: 'Most complete',
    title: 'Full Mock + Analysis',
    body: 'Sit a complete exam, then unpack every mistake with topic-level analysis and a next-step plan.',
    bullets: ['Full-length timed simulation', 'Topic-by-topic performance report', 'Mistake notebook & next steps'],
    icon: BarChart3,
    route: '/tests',
    cta: 'Take a full mock',
    featured: true,
  },
];

export function ChooseYourPath() {
  return (
    <section id="paths" aria-labelledby="paths-title" className="relative px-5 py-16 sm:px-10 sm:py-24 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-accent text-[10px] font-bold uppercase tracking-[0.22em] text-primary shadow-xs">
            Pick your lane
          </p>
          <h2
            id="paths-title"
            className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]"
          >
            Choose the path that <span className="text-primary">fits you.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            One platform, two exams, and a practice flow that adapts to the score you actually need.
          </p>
        </div>

        <div className="mt-11 grid items-stretch gap-5 md:grid-cols-3">
          {paths.map((path) => {
            const Icon = path.icon;
            return (
              <article
                key={path.key}
                className={[
                  'group relative flex flex-col overflow-hidden rounded-[1.75rem] border p-6 transition-all duration-300 hover:-translate-y-1.5 sm:p-7',
                  path.featured
                    ? 'border-primary bg-primary text-white shadow-[0_24px_50px_-18px_rgba(214,40,57,0.65)] hover:shadow-[0_32px_60px_-18px_rgba(214,40,57,0.75)]'
                    : 'border-line bg-white text-ink shadow-card hover:border-primary/30 hover:shadow-lift',
                ].join(' ')}
              >
                {path.featured && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border-[22px] border-white/10"
                    />
                    <span className="absolute right-5 top-5 rounded-full bg-cream px-3 py-1 font-accent text-[9px] font-bold uppercase tracking-[0.18em] text-primary">
                      Recommended
                    </span>
                  </>
                )}

                <span
                  className={[
                    'grid h-13 w-13 place-items-center rounded-2xl border',
                    path.featured
                      ? 'border-white/25 bg-white/15 text-cream'
                      : 'border-line bg-cream text-primary',
                  ].join(' ')}
                >
                  <Icon className="h-6 w-6" />
                </span>

                <p
                  className={[
                    'mt-6 font-accent text-[10px] font-bold uppercase tracking-[0.2em]',
                    path.featured ? 'text-white' : 'text-muted',
                  ].join(' ')}
                >
                  {path.eyebrow}
                </p>
                <h3 className="mt-1.5 font-display text-3xl font-extrabold leading-none tracking-tight">
                  {path.title}
                </h3>
                <p
                  className={[
                    'mt-3 text-sm leading-relaxed',
                    path.featured ? 'text-white' : 'text-muted',
                  ].join(' ')}
                >
                  {path.body}
                </p>

                <ul className="mt-5 flex-1 space-y-2.5">
                  {path.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-sm">
                      <span
                        className={[
                          'mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full',
                          path.featured ? 'bg-white/20 text-cream' : 'bg-primary-soft text-primary',
                        ].join(' ')}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span className={path.featured ? 'text-white' : 'text-ink/80'}>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={path.route}
                  className={[
                    'group/cta mt-6 inline-flex items-center justify-between gap-2 rounded-full px-5 py-3 font-secondary text-sm font-bold transition-colors',
                    path.featured
                      ? 'bg-cream text-primary hover:bg-dark hover:text-cream'
                      : 'bg-ink text-white hover:bg-primary',
                  ].join(' ')}
                >
                  {path.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/cta:translate-x-1" />
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          Not sure yet?{' '}
          <a href="#sample" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary">
            Try the 60-second sample question
          </a>{' '}
          before you commit.
        </p>
      </div>
    </section>
  );
}
