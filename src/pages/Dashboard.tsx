import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Flame, Target, TrendingUp } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { useAuth } from '../features/auth/AuthContext';
import { repo } from '../lib/db/repo';
import { getQuestion, getTest } from '../lib/content';
import { breakdownBySection, overallBand } from '../lib/scoring/ielts';
import { satSectionScore, satTotal, sectionAccuracy } from '../lib/scoring/sat';
import type { FeedbackReport, Profile, TestAttempt } from '../lib/types';
import { Badge, Button, Card, ProgressBar, SectionHeading, StatCard } from '../components/ui';
import { ProgressChart, type ChartPoint } from '../components/charts/ProgressChart';
import { formatDuration } from '../lib/utils';

function attemptScore(attempt: TestAttempt): number {
  const test = getTest(attempt.testId);
  if (!test) return 0;
  const questions = Object.values(attempt.answers)
    .map((answer) => getQuestion(answer.questionId))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
  if (test.exam === 'sat') {
    const rw = sectionAccuracy(attempt, questions, 'rw');
    const math = sectionAccuracy(attempt, questions, 'math');
    if (rw.total > 0 && math.total > 0) {
      return satTotal(satSectionScore(rw.correct, rw.total), satSectionScore(math.correct, math.total));
    }
    const section = rw.total > 0 ? rw : math;
    return satSectionScore(section.correct, section.total);
  }
  const bands = breakdownBySection(attempt, questions).map((item) => item.band);
  return overallBand(bands);
}

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [feedback, setFeedback] = useState<FeedbackReport[]>([]);

  useEffect(() => {
    if (!user) return;
    void Promise.all([
      repo.getProfile(user.id),
      repo.listAttempts(user.id),
      repo.listFeedback(user.id),
    ]).then(([p, a, f]) => {
      setProfile(p ?? null);
      setAttempts(a);
      setFeedback(f);
    });
  }, [user]);

  const chartData: ChartPoint[] = useMemo(
    () =>
      [...attempts]
        .reverse()
        .filter((attempt) => attempt.status === 'completed')
        .slice(-8)
        .map((attempt, index) => ({
          label: `T${index + 1}`,
          value: attemptScore(attempt),
        })),
    [attempts],
  );

  const streak = useMemo(() => {
    const days = [...new Set(attempts.map((a) => new Date(a.startedAt).toISOString().slice(0, 10)))].sort().reverse();
    if (days.length === 0) return 0;
    let count = 0;
    const cursor = new Date();
    for (let i = 0; i < days.length; i += 1) {
      const key = cursor.toISOString().slice(0, 10);
      if (days[i] === key) {
        count += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else if (days[i] < key) {
        break;
      }
    }
    return Math.max(count, days.includes(new Date().toISOString().slice(0, 10)) ? 1 : 0);
  }, [attempts]);

  if (!user) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <h1 className="text-2xl font-bold">Your dashboard is waiting</h1>
        <p className="mt-2 text-sm text-muted dark:text-cream/60">
          Sign in or continue as a guest to track scores, streaks and daily goals.
        </p>
        <Link to="/auth" className="mt-5 inline-block">
          <Button>Get started</Button>
        </Link>
      </Card>
    );
  }

  const latestScore = feedback[0]?.scoreValue ?? (attempts.length ? attemptScore(attempts[0]) : 0);
  const target = profile?.targetScore ?? (profile?.exam === 'sat' ? 1200 : 7);
  const goalMinutes = profile?.dailyMinutes ?? 30;
  const todayTasks = 0;
  const goalProgress = Math.min(100, (todayTasks / Math.max(1, Math.ceil(goalMinutes / 15))) * 100);
  const lastAttempt = attempts[0];

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Your dashboard"
        subtitle={profile ? `${appConfig.exams[profile.exam].label} · target ${target}` : 'Finish onboarding to personalise this page.'}
        action={
          profile ? (
            <Badge tone="green">Plan active</Badge>
          ) : (
            <Link to="/onboarding">
              <Button size="sm">Finish setup</Button>
            </Link>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Predicted" value={latestScore || '—'} hint={appConfig.exams[profile?.exam ?? 'ielts-academic'].scoreLabel} />
        <StatCard label="Target" value={target} hint="Set in onboarding" />
        <StatCard label="Day streak" value={streak} hint="Consecutive test days" />
        <StatCard label="Tests taken" value={attempts.length} hint="Across all modes" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Score trend</h2>
            <TrendingUp className="h-4 w-4 text-brand-600" />
          </div>
          <ProgressChart data={chartData} label={profile?.exam === 'sat' ? 'SAT score' : 'IELTS band'} />
        </Card>
        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Daily goal</h2>
              <Flame className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-sm text-muted dark:text-cream/60">
              {goalMinutes} minutes · {todayTasks} tasks done today
            </p>
            <ProgressBar className="mt-3" value={goalProgress} />
            <Link
              to="/trainer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 underline dark:text-brand-300"
            >
              Open trainer <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
          <Card className="p-5">
            <h2 className="font-semibold">Next milestone</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted dark:text-cream/60">
              <CalendarDays className="h-4 w-4" />
              {profile?.examDate ? `Exam on ${profile.examDate}` : 'Add an exam date in onboarding'}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted dark:text-cream/60">
              <Target className="h-4 w-4" />
              {target - latestScore > 0 ? `${target - latestScore} points/bands to go` : 'Target reached in practice'}
            </p>
          </Card>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Continue learning</h2>
          <Link to="/tests" className="text-sm font-semibold text-brand-700 underline dark:text-brand-300">
            All tests
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { to: '/tests/ielts-reading-section', title: 'IELTS Reading mock', body: '12 questions · 30 min' },
            { to: '/tests/sat-rw-full', title: 'SAT RW mock', body: 'Adaptive modules · 32 min' },
            { to: '/writing', title: 'Writing feedback', body: 'Task 1 & Task 2' },
          ].map((item) => (
            <Link key={item.to} to={item.to}>
              <Card className="h-full p-5 transition hover:border-brand-500">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted dark:text-cream/55">{item.body}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {lastAttempt && (
        <Card className="p-5">
          <h2 className="font-semibold">Most recent attempt</h2>
          <p className="mt-1 text-sm text-muted dark:text-cream/60">
            {getTest(lastAttempt.testId)?.title ?? lastAttempt.testId} · started{' '}
            {new Date(lastAttempt.startedAt).toLocaleString()} · elapsed {formatDuration((lastAttempt.completedAt ?? Date.now()) / 1000 - lastAttempt.startedAt / 1000)}
          </p>
          <Link to={`/results/${lastAttempt.id}`} className="mt-3 inline-block">
            <Button size="sm" variant="secondary">View report</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
