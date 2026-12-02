import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { evaluateWriting, type WritingEvaluation } from '../lib/ai/evaluators';
import { writingPrompts } from '../lib/content';
import { repo } from '../lib/db/repo';
import { overallBand } from '../lib/scoring/ielts';
import { uid } from '../lib/utils';
import type { WritingSubmission } from '../lib/types';
import { Badge, Button, Card, SectionHeading, Select, Textarea } from '../components/ui';

export default function Writing() {
  const [promptId, setPromptId] = useState(writingPrompts[0].id);
  const [text, setText] = useState('');
  const [result, setResult] = useState<WritingEvaluation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prompt = useMemo(
    () => writingPrompts.find((p) => p.id === promptId) ?? writingPrompts[0],
    [promptId],
  );
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const minimum = prompt.task === 'task2' ? 250 : 150;

  async function evaluate() {
    setBusy(true);
    setError(null);
    const submission: WritingSubmission = {
      id: uid('writing'),
      userId: localStorage.getItem('preppath-user-id'),
      exam: prompt.exam,
      task: prompt.task,
      prompt: prompt.prompt,
      text,
      createdAt: Date.now(),
    };
    try {
      await repo.saveWriting(submission);
      const evaluation = await evaluateWriting(submission);
      setResult(evaluation);
      await repo.saveFeedback({
        id: uid('report'),
        kind: 'writing',
        sourceId: submission.id,
        userId: submission.userId,
        scoreLabel: 'Estimated writing band',
        scoreValue: evaluation.band,
        criteria: evaluation.criteria,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
        recommendations: evaluation.recommendations,
        improvedSample: evaluation.improvedSample,
        createdAt: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Writing practice"
        subtitle="Task 1 and Task 2 feedback against the four IELTS criteria."
        action={<Badge tone="amber">Estimate only</Badge>}
      />

      <Card className="space-y-4 p-5">
        <label className="block text-sm font-medium">
          Prompt
          <Select value={promptId} onChange={(event) => setPromptId(event.target.value)}>
            {writingPrompts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.task === 'task1' ? 'Task 1' : 'Task 2'} · {item.exam.replace('ielts-', 'IELTS ')}
              </option>
            ))}
          </Select>
        </label>
        <div className="rounded-xl bg-cream p-4 text-sm leading-6 dark:bg-white/10">
          {prompt.prompt}
        </div>
        <label className="block text-sm font-medium">
          Your answer
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={14}
            placeholder="Write your answer here…"
            aria-label="Writing answer"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={`text-sm ${wordCount < minimum ? 'text-amber-700 dark:text-amber-300' : 'text-green-700 dark:text-green-300'}`}>
            {wordCount} words · minimum {minimum}
          </p>
          <Button onClick={() => void evaluate()} disabled={busy || wordCount === 0}>
            {busy ? 'Evaluating…' : 'Get feedback'}
          </Button>
        </div>
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          {appConfig.aiNotice} Responses are cached so repeat evaluations do not spend your quota.
        </p>
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      </Card>

      {result && (
        <Card className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Writing feedback</h2>
            <Badge tone="green">Estimated band {result.band}</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(result.criteria).map(([key, value]) => (
              <div key={key} className="rounded-xl border border-line p-3 dark:border-white/15">
                <p className="text-xs text-muted dark:text-cream/55">{key}</p>
                <p className="text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted dark:text-cream/55">
            Overall from criteria: {overallBand(Object.values(result.criteria))}
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-green-700 dark:text-green-300">Strengths</h3>
              {result.strengths.map((item) => <p key={item} className="text-sm">• {item}</p>)}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-300">Weaknesses</h3>
              {result.weaknesses.map((item) => <p key={item} className="text-sm">• {item}</p>)}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-300">Next steps</h3>
              {result.recommendations.map((item) => <p key={item} className="text-sm">• {item}</p>)}
            </div>
          </div>

          {result.corrections.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold">Sentence-level corrections</h3>
              <div className="space-y-2">
                {result.corrections.map((item, index) => (
                  <div key={index} className="rounded-lg bg-cream p-3 text-sm dark:bg-white/10">
                    <span className="text-red-600 dark:text-red-300">{item.original}</span>{' → '}
                    <span className="text-green-700 dark:text-green-300">{item.suggestion}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-2 flex items-center gap-2 font-semibold">
              <Bot className="h-4 w-4" /> Improved sample answer
            </h3>
            <p className="whitespace-pre-wrap rounded-xl bg-cream p-4 text-sm leading-7 dark:bg-white/10">
              {result.improvedSample}
            </p>
          </div>

          <Link to="/trainer?generate=1" className="inline-block">
            <Button variant="secondary">Add these goals to my plan</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
