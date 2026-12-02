/* eslint-disable react-hooks/exhaustive-deps -- plan is built only when the query flag changes */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck2, Sparkles, WandSparkles } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { useAuth } from '../features/auth/AuthContext';
import { getQuestion, lessons, questions } from '../lib/content';
import { repo } from '../lib/db/repo';
import { uid, todayKey } from '../lib/utils';
import type { FeedbackReport, Mistake, Profile, StudyPlan } from '../lib/types';
import { Badge, Button, Card, Checkbox, EmptyState, SectionHeading, Spinner } from '../components/ui';

export default function Trainer() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'general' | 'personalized'>('general');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [feedback, setFeedback] = useState<FeedbackReport[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userId = user?.id ?? 'local-learner';
    void Promise.all([
      repo.getProfile(userId),
      repo.getPlan(user ? userId : null),
      repo.listMistakes(user ? userId : null),
      repo.listFeedback(user ? userId : null),
    ]).then(([p, planRow, m, f]) => {
      setProfile(p ?? null);
      setPlan(planRow ?? null);
      setMistakes(m);
      setFeedback(f);
    });
  }, [user]);

  const weakTopics = useMemo(() => {
    const counts: Record<string, number> = {};
    mistakes.forEach((mistake) => {
      const question = getQuestion(mistake.questionId);
      if (question) counts[question.topic] = (counts[question.topic] ?? 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic);
  }, [mistakes]);

  async function buildPlan() {
    setLoading(true);
    const exam = profile?.exam ?? 'ielts-academic';
    const dailyMinutes = profile?.dailyMinutes ?? 30;
    const topics = weakTopics.length ? weakTopics : ['vocabulary', 'algebra', 'study habits'];
    const planId = uid('plan');
    const tasks = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(Date.now() + index * 86_400_000).toISOString().slice(0, 10);
      const topic = topics[index % topics.length];
      const related = questions.filter((q) => q.topic === topic).slice(0, 3).map((q) => q.id);
      const type = index === 6 ? 'mock' : index === 0 ? 'lesson' : index % 3 === 2 ? 'review' : 'practice';
      return {
        id: uid('task'),
        planId,
        date,
        title:
          type === 'mock'
            ? 'Take a full mock and review every wrong answer'
            : type === 'lesson'
              ? `Study strategy lesson: ${topic}`
              : type === 'review'
                ? `Review flashcards and mistakes on ${topic}`
                : `Practice ${topic} questions`,
        type,
        durationMin: Math.min(dailyMinutes, type === 'mock' ? Math.max(dailyMinutes, 30) : dailyMinutes),
        completed: false,
        questionIds: related,
      } as const;
    });
    const nextPlan: StudyPlan = {
      id: planId,
      userId: user?.id ?? null,
      createdAt: Date.now(),
      exam,
      targetScore: profile?.targetScore ?? (exam === 'sat' ? 1200 : 7),
      tasks: [...tasks],
    };
    await repo.savePlan(nextPlan);
    setPlan(nextPlan);
    setLoading(false);
    setTab('personalized');
  }

  const shouldGenerate = params.get('generate') === '1';
  useEffect(() => {
    if (shouldGenerate) void buildPlan();
  }, [shouldGenerate]);

  function toggleTask(taskId: string) {
    if (!plan) return;
    const tasks = plan.tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task,
    );
    const next = { ...plan, tasks };
    setPlan(next);
    void repo.savePlan(next);
  }

  const visibleLessons = profile ? lessons.filter((l) => l.exam === profile.exam) : lessons;

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Trainers"
        subtitle="A structured path for everyone, plus a plan that adapts to your results."
        action={<Badge tone="brand">{appConfig.exams[profile?.exam ?? 'ielts-academic'].label}</Badge>}
      />

      <div className="flex gap-2">
        <Button variant={tab === 'general' ? 'primary' : 'secondary'} onClick={() => setTab('general')}>
          General Trainer
        </Button>
        <Button variant={tab === 'personalized' ? 'primary' : 'secondary'} onClick={() => setTab('personalized')}>
          Personalized Trainer
        </Button>
      </div>

      {tab === 'general' ? (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleLessons.map((lesson) => (
            <Card key={lesson.id} className="p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-semibold">{lesson.title}</h3>
                <Badge tone="slate">{lesson.minutes} min</Badge>
              </div>
              <p className="text-sm text-muted dark:text-cream/60">{lesson.summary}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {lesson.body.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="flex items-center gap-2 font-semibold">
                <WandSparkles className="h-5 w-5 text-brand-600" /> Adaptive study plan
              </h2>
              <p className="mt-1 text-sm text-muted dark:text-cream/60">
                Built from your diagnostic, {mistakes.length} mistakes and {feedback.length} feedback reports.
                {weakTopics.length > 0 && ` Weak areas: ${weakTopics.join(', ')}.`}
              </p>
            </div>
            <Button onClick={() => void buildPlan()} disabled={loading}>
              {loading ? 'Building…' : plan ? 'Rebuild plan' : 'Build my plan'}
            </Button>
          </Card>

          {loading ? (
            <Spinner label="Creating your plan…" />
          ) : !plan ? (
            <EmptyState title="No plan yet" body="Build a plan to get daily tasks based on your results." />
          ) : (
            <Card className="p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">7-day plan</h3>
                <Badge tone="green">Target {plan.targetScore}</Badge>
              </div>
              <div className="space-y-2">
                {plan.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3 dark:border-white/15"
                  >
                    <Checkbox
                      label=""
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      aria-label={`Mark ${task.title} complete`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium ${task.completed ? 'line-through opacity-60' : ''}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-muted dark:text-cream/55">
                        {task.date} · {task.durationMin} min · {task.type}
                      </p>
                    </div>
                    {task.questionIds && task.questionIds.length > 0 && (
                      <Badge tone="slate">{task.questionIds.length} questions</Badge>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted dark:text-cream/55">
                <CalendarCheck2 className="h-3.5 w-3.5" /> The plan is rebuilt after every mock test.
              </p>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 text-brand-600" /> How adaptation works
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-muted dark:text-cream/60">
              <li>• Wrong answers are collected in the mistake notebook with topic tags.</li>
              <li>• Your three most-missed topics become the next cycle's practice tasks.</li>
              <li>• Difficulty rises when your mock accuracy is above 70%.</li>
              <li>• Feedback reports add writing and speaking goals to the next plan.</li>
            </ul>
          </Card>
        </div>
      )}
      <p className="text-center text-xs text-muted dark:text-cream/55">Today: {todayKey()}</p>
    </div>
  );
}
