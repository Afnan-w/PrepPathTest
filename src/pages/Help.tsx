import { Link, useParams } from 'react-router-dom';
import { appConfig } from '../config/app.config';
import { getLessonByExam } from '../lib/content';
import { Badge, Card, SectionHeading } from '../components/ui';

const overview = {
  ielts: {
    format: 'Four sections: Listening, Reading, Writing and Speaking. Academic and General differ in Reading and Writing.',
    timing: 'Listening ~30 minutes, Reading 60 minutes, Writing 60 minutes, Speaking 11–14 minutes.',
    scoring: 'Each section gets a band 0–9 in half-band steps. The overall band is the rounded average.',
    registration: 'Book through an authorised IELTS test centre in your country. Bring the ID used at booking on test day.',
    tips: ['Read the instructions carefully.', 'Manage your time per section.', 'For Writing, plan before you write.', 'For Speaking, extend answers with examples.'],
  },
  sat: {
    format: 'Two sections: Reading & Writing and Math. Each has two adaptive modules in the digital test.',
    timing: 'Reading & Writing 64 minutes; Math 70 minutes. Digital SAT total is about 2 hours 14 minutes.',
    scoring: 'Each section is 200–800; total 400–1600. Module 1 performance determines Module 2 difficulty.',
    registration: 'Register through the official College Board account. Check your testing window and bring an approved photo ID.',
    tips: ['Use the question navigator and flag uncertain items.', 'Strikethrough wrong choices on screen.', 'Use the calculator, but set up the algebra first.', 'For grid-ins, enter numbers only.'],
  },
} as const;

export default function Help() {
  const { exam } = useParams();
  const key = exam === 'sat' ? 'sat' : 'ielts';
  const data = overview[key];
  const examKey = key === 'sat' ? 'sat' : 'ielts-academic';
  const lessons = getLessonByExam(examKey);

  return (
    <div className="space-y-8">
      <SectionHeading
        title={`${key === 'sat' ? 'SAT' : 'IELTS'} help & overview`}
        subtitle="Format, scoring, timing, registration basics and test-day tips."
        action={<Badge tone="amber">Estimates only</Badge>}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(data)
          .filter(([name]) => name !== 'tips')
          .map(([name, value]) => (
            <Card key={name} className="p-5">
              <h2 className="mb-2 capitalize font-semibold">{name}</h2>
              <p className="text-sm leading-6 text-muted dark:text-cream/60">{value}</p>
            </Card>
          ))}
      </div>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Test-day tips</h2>
        <ul className="grid gap-2 text-sm text-ink/80 dark:text-cream/70 sm:grid-cols-2">
          {data.tips.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      </Card>

      <div>
        <h2 className="mb-4 text-xl font-bold">Strategy lessons</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-semibold">{lesson.title}</h3>
                <Badge tone="slate">{lesson.minutes} min</Badge>
              </div>
              <p className="text-sm text-muted dark:text-cream/60">{lesson.summary}</p>
              <ul className="mt-3 space-y-1 text-sm text-ink/80 dark:text-cream/70">
                {lesson.body.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>

      <Card className="p-5 text-sm text-muted dark:text-cream/60">
        <p className="font-semibold text-ink dark:text-cream">Disclaimer</p>
        <p className="mt-1">{appConfig.disclaimer}</p>
        <Link
          to="/tests"
          className="mt-3 inline-block font-semibold text-brand-700 underline dark:text-brand-300"
        >
          Try a mock test →
        </Link>
      </Card>
    </div>
  );
}
