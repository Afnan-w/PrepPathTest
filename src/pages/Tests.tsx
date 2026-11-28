import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Play, RotateCcw } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { useAuth } from '../features/auth/AuthContext';
import { tests, getQuestion } from '../lib/content';
import { repo } from '../lib/db/repo';
import { formatDuration } from '../lib/utils';
import type { TestAttempt } from '../lib/types';
import { Badge, Button, Card, SectionHeading } from '../components/ui';

const modeLabels = { full: 'Full mock', section: 'Section test', drill: 'Timed drill' } as const;

export default function Tests() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);

  useEffect(() => {
    const userId = user?.id ?? localStorage.getItem('preppath-user-id');
    if (!userId) return;
    void repo.listAttempts(userId).then(setAttempts);
  }, [user]);

  const activeByTest = new Map(
    attempts.filter((a) => a.status === 'in-progress').map((a) => [a.testId, a]),
  );

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Mock tests & drills"
        subtitle="Every question is original. Timers, flags and answers autosave as you work."
        action={<Badge tone="amber">Scores are estimates</Badge>}
      />

      {activeByTest.size > 0 && (
        <Card className="border-brand-400 p-5">
          <h2 className="font-semibold">Resume where you left off</h2>
          <div className="mt-3 space-y-2">
            {[...activeByTest.entries()].map(([testId, attempt]) => (
              <div key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <span className="text-sm">
                  {tests.find((t) => t.id === testId)?.title ?? testId} · saved{' '}
                  {new Date(attempt.startedAt).toLocaleString()}
                </span>
                <Link to={`/tests/${testId}`}>
                  <Button size="sm" variant="secondary">
                    <RotateCcw className="h-3.5 w-3.5" /> Resume
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(['ielts-academic', 'ielts-general', 'sat'] as const).map((exam) => {
        const list = tests.filter((test) => test.exam === exam);
        if (list.length === 0) return null;
        return (
          <section key={exam}>
            <h2 className="mb-3 text-xl font-bold">{appConfig.exams[exam].label}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {list.map((test) => {
                const questionCount = test.sections.reduce((sum, s) => sum + s.questionIds.length, 0);
                const firstQuestion = test.sections[0]?.questionIds[0]
                  ? getQuestion(test.sections[0].questionIds[0])
                  : undefined;
                return (
                  <Card key={test.id} className="flex h-full flex-col p-5">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Badge>{modeLabels[test.mode]}</Badge>
                      <Badge tone="slate">{firstQuestion?.section ?? test.sections[0]?.section}</Badge>
                      {test.adaptive && <Badge tone="green">Adaptive</Badge>}
                    </div>
                    <h3 className="font-semibold">{test.title}</h3>
                    <p className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-400">{test.description}</p>
                    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5" /> {formatDuration(test.totalDurationSec)}
                      </span>
                      <span>{questionCount} questions</span>
                    </div>
                    <Link to={`/tests/${test.id}`} className="mt-4">
                      <Button className="w-full">
                        <Play className="h-3.5 w-3.5" /> {activeByTest.has(test.id) ? 'Resume' : 'Start test'}
                      </Button>
                    </Link>
                  </Card>
                );
              })}
            </div>
          </section>
        );
      })}

      <Card className="p-5 text-sm text-slate-600 dark:text-slate-400">
        <p className="font-semibold text-slate-800 dark:text-slate-200">Guest mode</p>
        <p className="mt-1">
          You can take tests without an account. Progress is stored in this browser. Sign in from the header to sync it.
        </p>
      </Card>
    </div>
  );
}
