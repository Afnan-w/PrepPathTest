import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, CheckCircle2, Clock3, XCircle } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { getQuestion, getTest } from '../lib/content';
import { repo } from '../lib/db/repo';
import { explainQuestion } from '../lib/ai/evaluators';
import { breakdownBySection, isAnswerCorrect, overallBand } from '../lib/scoring/ielts';
import { satSectionScore, satTotal } from '../lib/scoring/sat';
import { formatDuration, percent, uid } from '../lib/utils';
import type { FeedbackReport, Question, TestAttempt } from '../lib/types';
import { Badge, Button, Card, SectionHeading, Spinner, StatCard } from '../components/ui';
import { ProgressChart, type ChartPoint } from '../components/charts/ProgressChart';
import { MathText } from '../components/exam/MathText';

interface ReviewRow {
  question: Question;
  value: string | string[] | null;
  correct: boolean;
  timeSec: number;
  attemptId: string;
}

function collectReview(attempts: TestAttempt[]): ReviewRow[] {
  const rows: ReviewRow[] = [];
  for (const attempt of attempts) {
    for (const answer of Object.values(attempt.answers)) {
      const question = getQuestion(answer.questionId);
      if (!question) continue;
      rows.push({
        question,
        value: answer.value,
        correct: isAnswerCorrect(answer.value, question.answer),
        timeSec: answer.timeSec ?? 0,
        attemptId: attempt.id,
      });
    }
  }
  return rows;
}

export default function Results() {
  const { attemptId } = useParams();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [allAttempts, setAllAttempts] = useState<TestAttempt[]>([]);
  const [missing, setMissing] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<Record<string, string>>({});
  const [loadingAi, setLoadingAi] = useState<string | null>(null);
  const [report, setReport] = useState<FeedbackReport | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    void (async () => {
      const primary = await repo.getAttempt(attemptId);
      if (!primary) {
        setMissing(true);
        return;
      }
      const ids = [...primary.adaptivePath, primary.id];
      const chain = (await Promise.all(ids.map((id) => repo.getAttempt(id)))).filter(
        (a): a is TestAttempt => Boolean(a),
      );
      setAttempts(chain);
      setAllAttempts(await repo.listAttempts(primary.userId));
    })();
  }, [attemptId]);

  const review = useMemo(() => collectReview(attempts), [attempts]);
  const primary = attempts[attempts.length - 1];
  const test = primary ? getTest(primary.testId) : undefined;

  const summary = useMemo(() => {
    if (!test || review.length === 0) return null;
    const correct = review.filter((r) => r.correct).length;
    const accuracy = percent(correct, review.length);
    if (test.exam === 'sat') {
      const rw = review.filter((r) => r.question.section === 'rw');
      const math = review.filter((r) => r.question.section === 'math');
      const rwScore = rw.length ? satSectionScore(rw.filter((r) => r.correct).length, rw.length) : 0;
      const mathScore = math.length ? satSectionScore(math.filter((r) => r.correct).length, math.length) : 0;
      return {
        scoreLabel: 'Estimated SAT score',
        scoreValue: rwScore && mathScore ? satTotal(rwScore, mathScore) : rwScore || mathScore,
        criteria: { 'Reading & Writing': rwScore, Math: mathScore, Accuracy: accuracy },
      };
    }
    const fakeAttempt: TestAttempt = {
      id: 'aggregate',
      userId: null,
      testId: test.id,
      startedAt: 0,
      answers: Object.fromEntries(
        review.map((r, index) => [
          `q${index}`,
          { questionId: r.question.id, value: r.value, flagged: false, struck: [], timeSec: r.timeSec },
        ]),
      ),
      sectionTimes: {},
      currentSectionId: '',
      status: 'completed',
      adaptivePath: [],
    };
    const bands = breakdownBySection(fakeAttempt, review.map((r) => r.question)).map((b) => b.band);
    const band = overallBand(bands);
    return {
      scoreLabel: 'Estimated IELTS band',
      scoreValue: band,
      criteria: Object.fromEntries(
        breakdownBySection(fakeAttempt, review.map((r) => r.question)).map((b) => [b.section, b.band]),
      ),
    };
  }, [review, test]);

  useEffect(() => {
    if (!summary || !primary || !test || report) return;
    const topicStats: Record<string, { correct: number; total: number }> = {};
    review.forEach((row) => {
      const stat = (topicStats[row.question.topic] ??= { correct: 0, total: 0 });
      stat.total += 1;
      if (row.correct) stat.correct += 1;
    });
    const ranked = Object.entries(topicStats)
      .map(([topic, stat]) => ({ topic, accuracy: percent(stat.correct, stat.total) }))
      .sort((a, b) => b.accuracy - a.accuracy);
    const nextReport: FeedbackReport = {
      id: uid('report'),
      kind: 'test',
      sourceId: primary.id,
      userId: primary.userId,
      scoreLabel: summary.scoreLabel,
      scoreValue: summary.scoreValue,
      criteria: summary.criteria,
      strengths: ranked.slice(0, 3).map((r) => `${r.topic} (${r.accuracy}%)`),
      weaknesses: ranked.slice(-3).reverse().map((r) => `${r.topic} (${r.accuracy}%)`),
      recommendations: [
        `Review ${ranked[0]?.topic ?? 'reading'} strategies in the General Trainer.`,
        'Rebuild the questions you got wrong in the mistake notebook.',
        'Let the Personalized Trainer assign two short drills on your weakest topics.',
      ],
      createdAt: Date.now(),
    };
    void repo.saveFeedback(nextReport).then(() => setReport(nextReport));
  }, [summary, primary, test, review, report]);

  async function loadAi(question: Question) {
    if (aiExplanations[question.id]) return;
    setLoadingAi(question.id);
    const result = await explainQuestion(question);
    setAiExplanations((current) => ({ ...current, [question.id]: result.explanation }));
    setLoadingAi(null);
  }

  if (missing) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="text-xl font-bold">Attempt not found</h1>
        <Link to="/tests" className="mt-3 inline-block text-brand-700 underline dark:text-brand-300">
          Back to tests
        </Link>
      </Card>
    );
  }

  if (!primary || !test || !summary) {
    return <Spinner label="Building your report…" />;
  }

  const previousScores = allAttempts
    .filter((a) => a.status === 'completed' && new Date(a.startedAt) < new Date(primary.startedAt))
    .slice(0, 5)
    .reverse()
    .map((attempt, index) => ({
      label: `Prev ${index + 1}`,
      value: attempt === primary ? summary.scoreValue : estimateAttemptScore(attempt),
    }));
  const chartData: ChartPoint[] = [
    ...previousScores,
    { label: 'This test', value: summary.scoreValue },
  ];
  const delta = previousScores.length
    ? summary.scoreValue - previousScores[previousScores.length - 1].value
    : null;
  const avgTime = Math.round(review.reduce((sum, row) => sum + row.timeSec, 0) / Math.max(1, review.length));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading title="Detailed test report" subtitle={test.title} />
        <Link to="/tests">
          <Button variant="secondary" size="sm"><ArrowLeft className="h-3.5 w-3.5" /> All tests</Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={summary.scoreLabel} value={summary.scoreValue || '—'} hint="Estimate only" />
        <StatCard label="Accuracy" value={`${percent(review.filter((r) => r.correct).length, review.length)}%`} />
        <StatCard label="Avg. time / question" value={formatDuration(avgTime)} />
        <StatCard
          label="Change vs previous"
          value={delta === null ? '—' : `${delta > 0 ? '+' : ''}${delta}`}
          hint={delta === null ? 'First attempt' : delta > 0 ? 'Improving' : 'Keep going'}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Score comparison</h2>
          <ProgressChart data={chartData} label={summary.scoreLabel} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Criteria breakdown</h2>
          <div className="space-y-3">
            {Object.entries(summary.criteria).map(([key, value]) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{key}</span>
                  <span className="font-semibold">{value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-cream-deep dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted dark:text-cream/55">{appConfig.aiNotice}</p>
        </Card>
      </div>

      {report && (
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">What to do next</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-green-700 dark:text-green-300">Strengths</h3>
              <ul className="mt-1 text-sm text-muted dark:text-cream/60">
                {report.strengths.map((s) => <li key={s}>• {s}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-300">Weaknesses</h3>
              <ul className="mt-1 text-sm text-muted dark:text-cream/60">
                {report.weaknesses.map((s) => <li key={s}>• {s}</li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-300">Recommendations</h3>
              <ul className="mt-1 text-sm text-muted dark:text-cream/60">
                {report.recommendations.map((s) => <li key={s}>• {s}</li>)}
              </ul>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/trainer?generate=1"><Button>Build personalized plan</Button></Link>
            <Link to="/notebook"><Button variant="secondary">Open mistake notebook</Button></Link>
          </div>
        </Card>
      )}

      <div>
        <h2 className="mb-4 text-xl font-bold">Per-question review</h2>
        <div className="space-y-3">
          {review.map((row, index) => (
            <Card key={`${row.attemptId}-${row.question.id}`} className="p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                {row.correct ? (
                  <Badge tone="green"><CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Correct</Badge>
                ) : (
                  <Badge tone="red"><XCircle className="mr-1 h-3.5 w-3.5" /> Wrong</Badge>
                )}
                <Badge tone="slate">{row.question.type}</Badge>
                <Badge tone="slate">{row.question.topic}</Badge>
                <span className="ml-auto flex items-center gap-1 text-xs text-muted dark:text-cream/55">
                  <Clock3 className="h-3.5 w-3.5" /> {formatDuration(row.timeSec)}
                </span>
              </div>
              <p className="text-sm font-medium">
                {index + 1}. <MathText text={row.question.prompt} />
              </p>
              {!row.correct && (
                <p className="mt-2 text-sm text-red-700 dark:text-red-300">
                  Your answer: {String(row.value ?? 'No answer')} · Correct: {String(row.question.answer)}
                </p>
              )}
              <p className="mt-2 text-sm text-muted dark:text-cream/60">{row.question.explanation}</p>
              {aiExplanations[row.question.id] && (
                <p className="mt-2 rounded-lg bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
                  <Bot className="mr-1 inline h-4 w-4" /> {aiExplanations[row.question.id]}
                </p>
              )}
              {!aiExplanations[row.question.id] && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="mt-2"
                  disabled={loadingAi === row.question.id}
                  onClick={() => void loadAi(row.question)}
                >
                  {loadingAi === row.question.id ? 'Asking AI…' : 'AI explanation (cached)'}
                </Button>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function estimateAttemptScore(attempt: TestAttempt) {
  const test = getTest(attempt.testId);
  if (!test) return 0;
  const rows = Object.values(attempt.answers)
    .map((a) => getQuestion(a.questionId))
    .filter((q): q is Question => Boolean(q));
  const correct = Object.values(attempt.answers).filter((a) => {
    const q = getQuestion(a.questionId);
    return q && isAnswerCorrect(a.value, q.answer);
  }).length;
  if (test.exam === 'sat') return satSectionScore(correct, Math.max(rows.length, 1));
  return overallBand(breakdownBySection(attempt, rows).map((b) => b.band));
}
