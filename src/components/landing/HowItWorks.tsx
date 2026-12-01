import { motion } from 'framer-motion';
import { ClipboardCheck, LineChart, PlayCircle } from 'lucide-react';

const steps = [
  {
    icon: PlayCircle,
    title: 'Pick a real mock test',
    body: 'Choose IELTS or Digital SAT, then start a full mock, section, or quick drill.',
  },
  {
    icon: ClipboardCheck,
    title: 'Practice with timing',
    body: 'Answer in a calm, exam-style interface with realistic pacing and clear navigation.',
  },
  {
    icon: LineChart,
    title: 'Review and improve',
    body: 'Check results, understand mistakes, and focus your next session where it matters.',
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">How it works</p>
          <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Simple flow, <em className="font-normal italic text-[var(--pp-teal-dark)]">serious practice.</em>
          </h2>
        </div>

        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-10 hidden h-px bg-[linear-gradient(90deg,transparent,rgba(15,118,110,0.35),transparent)] md:block" aria-hidden="true" />
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="relative rounded-[var(--pp-radius-card)] border border-[var(--pp-line)] bg-white/55 p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--pp-teal-soft)] text-[var(--pp-teal-dark)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--pp-muted)]">Step {i + 1}</span>
                </div>
                <h3 className="mt-5 text-2xl leading-tight tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--pp-muted)]">{step.body}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
