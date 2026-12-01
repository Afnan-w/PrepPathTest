import { motion } from 'framer-motion';
import { BarChart3, BookOpenCheck, Clock3, MessageSquareText, NotebookPen, Sparkles } from 'lucide-react';

const features = [
  {
    icon: Clock3,
    title: 'Real exam timing',
    body: 'Practice with section timers, mock pacing, and focused drills that feel close to test day.',
    tint: 'bg-[var(--pp-mint)]/70',
  },
  {
    icon: BarChart3,
    title: 'Clear score insights',
    body: 'See accuracy, strengths, and weak areas after each attempt so you know what to study next.',
    tint: 'bg-white/70',
  },
  {
    icon: BookOpenCheck,
    title: 'IELTS + Digital SAT',
    body: 'One place for both exams, with content organized by exam, section, and skill.',
    tint: 'bg-[var(--pp-butter)]/75',
  },
  {
    icon: MessageSquareText,
    title: 'Writing & speaking practice',
    body: 'Practice prompts and feedback flows designed to help you improve, not just score.',
    tint: 'bg-[var(--pp-lavender)]/70',
  },
  {
    icon: NotebookPen,
    title: 'Mistake notebook',
    body: 'Turn missed questions into review material and build a smarter study loop.',
    tint: 'bg-white/70',
  },
  {
    icon: Sparkles,
    title: 'AI-assisted, honest',
    body: 'Optional AI help with clear limits and disclaimers. AI can be wrong; official criteria matter.',
    tint: 'bg-[var(--pp-blush)]/70',
  },
];

export function FeaturesBento() {
  return (
    <section id="features" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">Why PrepPathTest</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Everything you need to practice <em className="font-normal italic text-[var(--pp-teal-dark)]">with purpose.</em>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[var(--pp-muted)] sm:text-lg">
            Built for focused preparation: realistic tests, useful feedback, and a calm interface that keeps you moving.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: Math.min(i * 0.05, 0.25) }}
                className={`rounded-[var(--pp-radius-card)] border border-[var(--pp-line)] p-6 ${f.tint}`}
              >
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/80 text-[var(--pp-teal-dark)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-2xl leading-tight tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--pp-muted)]">{f.body}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
