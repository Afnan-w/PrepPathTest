import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  Bot,
  Calculator,
  CheckCircle2,
  Clock3,
  Headphones,
  NotebookPen,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { appConfig } from '../config/app.config';
import { Badge, Button, Card } from '../components/ui';

const features = [
  { icon: Clock3, title: 'Exam-like timing', body: 'Full mocks, section tests and timed drills with a realistic navigator.' },
  { icon: BarChart3, title: 'Detailed feedback', body: 'Accuracy by topic, time per question, strengths and next steps.' },
  { icon: Bot, title: 'Personalized trainer', body: 'A plan that adapts after every test and assigns daily tasks.' },
  { icon: Headphones, title: 'Speaking & listening', body: 'Browser speech tools and generated scripts — no paid speech API.' },
  { icon: NotebookPen, title: 'Mistake notebook', body: 'Wrong answers become flashcards with spaced repetition.' },
  { icon: Calculator, title: 'Digital SAT tools', body: 'Adaptive modules, grid-ins, KaTeX math and a built-in calculator.' },
];

const appName = appConfig.name;

const faqs = [
  {
    q: `Is ${appName} really free?`,
    a: 'Yes. The code is open source and the recommended stack uses free tiers. AI calls are cached, rate-limited and queued so free quotas last.',
  },
  {
    q: 'Are the scores official?',
    a: `No. ${appName} scores and bands are estimates for practice only. Official results come from IELTS test centres and the College Board.`,
  },
  {
    q: 'Where do the questions come from?',
    a: 'All questions are original. We do not copy IELTS, SAT, Cambridge, British Council, IDP or College Board material. New AI-generated questions require human review before publishing.',
  },
  {
    q: 'Can I use it offline?',
    a: `Yes. ${appName} is an installable PWA. Already-loaded practice and guest progress work offline; sync resumes when you are back online.`,
  },
];

export default function Landing() {
  return (
    <div className="space-y-20">
      <section className="grid items-center gap-10 pt-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Badge tone="green">100% free-tier friendly</Badge>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            {appConfig.name}
            <span className="block text-brand-700 dark:text-brand-400">{appConfig.tagline}</span>
          </h1>
          <p className="max-w-xl text-lg text-slate-600 dark:text-slate-300">{appConfig.description}</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/auth">
              <Button size="lg">Start practising free</Button>
            </Link>
            <Link to="/tests">
              <Button size="lg" variant="secondary">
                Browse mock tests
              </Button>
            </Link>
          </div>
          <ul className="grid gap-2 text-sm text-slate-700 dark:text-slate-300 sm:grid-cols-2">
            {['No credit card', 'Guest mode', 'Offline PWA', 'AI-assisted feedback'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-600" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-600" />
            <h2 className="font-semibold">One test. A complete feedback loop.</h2>
          </div>
          <div className="space-y-4">
            {[
              ['01', 'Take a realistic mock', 'Timer, navigator, flags and autosave.'],
              ['02', 'See exactly where you lost marks', 'Topic, question type and time analysis.'],
              ['03', 'Train only what matters', 'AI builds your next plan from your mistakes.'],
            ].map(([step, title, body]) => (
              <div key={step} className="flex gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <span className="font-mono text-xs font-bold text-brand-600">{step}</span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section>
        <h2 className="mb-6 text-center text-3xl font-bold">Built for both exams</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <BookOpenCheck className="mb-3 h-7 w-7 text-brand-600" />
            <h3 className="text-xl font-semibold">IELTS</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Academic and General practice with listening scripts, reading passages, writing criteria feedback and speaking cue cards.
            </p>
            <Link to="/help/ielts" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">
              IELTS overview
            </Link>
          </Card>
          <Card className="p-6">
            <Calculator className="mb-3 h-7 w-7 text-brand-600" />
            <h3 className="text-xl font-semibold">Digital SAT</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Adaptive Reading & Writing and Math modules, MCQ and grid-in questions, KaTeX rendering and an on-screen calculator.
            </p>
            <Link to="/help/sat" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline">
              SAT overview
            </Link>
          </Card>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-center text-3xl font-bold">Everything you need to improve</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="p-5">
              <feature.icon className="mb-3 h-6 w-6 text-brand-600" />
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{feature.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-center text-3xl font-bold">Frequently asked questions</h2>
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.q} className="p-5">
              <h3 className="font-semibold">{faq.q}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{faq.a}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-brand-900 p-8 text-center text-white">
        <ShieldCheck className="mx-auto mb-3 h-8 w-8" />
        <h2 className="text-2xl font-bold">Original content. Honest estimates.</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-brand-100">{appConfig.disclaimer}</p>
      </section>
    </div>
  );
}
