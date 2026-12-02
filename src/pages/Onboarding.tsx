import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appConfig, type ExamId } from '../config/app.config';
import { useAuth } from '../features/auth/AuthContext';
import { repo } from '../lib/db/repo';
import { getQuestionsByIds } from '../lib/content';
import { isAnswerCorrect } from '../lib/scoring/ielts';
import type { Difficulty, Profile } from '../lib/types';
import { Badge, Button, Card, Input, ProgressBar, SectionHeading, Select } from '../components/ui';

const steps = ['Exam', 'Target & date', 'Diagnostic', 'Study time'];

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [exam, setExam] = useState<ExamId>('ielts-academic');
  const [target, setTarget] = useState<number>(7);
  const [examDate, setExamDate] = useState('');
  const [minutes, setMinutes] = useState(30);
  const [diagnostic, setDiagnostic] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const diagnosticQuestions = getQuestionsByIds(['ir1', 'rw1', 'm1']);

  function chooseExam(next: ExamId) {
    setExam(next);
    setTarget(next === 'sat' ? 1200 : 7);
  }

  function currentLevel(): Difficulty {
    const correct = diagnosticQuestions.filter((q) => isAnswerCorrect(diagnostic[q.id] ?? null, q.answer)).length;
    if (correct >= 3) return 'hard';
    if (correct >= 2) return 'medium';
    return 'easy';
  }

  async function finish() {
    const userId = user?.id ?? `guest_${Date.now()}`;
    const profile: Profile = {
      userId,
      exam,
      targetScore: target,
      examDate: examDate || null,
      currentLevel: currentLevel(),
      dailyMinutes: minutes,
      updatedAt: Date.now(),
    };
    setBusy(true);
    await repo.saveProfile(profile);
    setBusy(false);
    navigate('/dashboard');
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <SectionHeading title="Set up your plan" subtitle="Four quick steps. You can change everything later." />
      <ProgressBar value={((step + 1) / steps.length) * 100} />
      <p className="text-xs font-medium uppercase tracking-wide text-brand-900 dark:text-brand-300">
        Step {step + 1} of {steps.length}: {steps[step]}
      </p>

      <Card className="space-y-5 p-6">
        {step === 0 && (
          <fieldset>
            <legend className="mb-3 font-semibold">Which exam are you preparing for?</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(appConfig.exams) as ExamId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => chooseExam(id)}
                  className={`rounded-xl border p-4 text-left text-sm transition ${
                    exam === id
                      ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/20 dark:bg-brand-900/30'
                      : 'border-line hover:border-brand-400 dark:border-white/15'
                  }`}
                >
                  <span className="block font-semibold">{appConfig.exams[id].label}</span>
                  <span className="text-xs text-muted dark:text-cream/55">{appConfig.exams[id].scoreLabel} score</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Target {exam === 'sat' ? 'total score' : 'band'}
              <Input
                type="number"
                min={exam === 'sat' ? 400 : 4}
                max={exam === 'sat' ? 1600 : 9}
                step={exam === 'sat' ? 10 : 0.5}
                value={target}
                onChange={(event) => setTarget(Number(event.target.value))}
              />
            </label>
            <label className="text-sm font-medium">
              Exam date (optional)
              <Input type="date" value={examDate} onChange={(event) => setExamDate(event.target.value)} />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-muted dark:text-cream/60">
              Answer three quick questions so we can estimate your starting level.
            </p>
            {diagnosticQuestions.map((question) => (
              <div key={question.id} className="rounded-xl border border-line p-3 dark:border-white/15">
                <p className="text-sm font-medium">{question.prompt}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(question.options ?? ['Your answer']).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setDiagnostic((current) => ({ ...current, [question.id]: option }))}
                      className={`rounded-lg px-3 py-1.5 text-xs ${
                        diagnostic[question.id] === option
                          ? 'bg-brand-700 text-white'
                          : 'bg-cream-deep dark:bg-white/10'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <Badge tone="slate">Estimated level: {currentLevel()}</Badge>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Daily study time: {minutes} minutes
              <input
                type="range"
                min={10}
                max={180}
                step={10}
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
                className="mt-3 w-full accent-brand-600"
              />
            </label>
            <Select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))}>
              {[15, 30, 45, 60, 90, 120].map((value) => (
                <option key={value} value={value}>
                  {value} minutes
                </option>
              ))}
            </Select>
            <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
              We will build a {minutes}-minute daily plan after your first mock test.
            </p>
          </div>
        )}
      </Card>

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          Back
        </Button>
        {step < steps.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)}>Continue</Button>
        ) : (
          <Button onClick={() => void finish()} disabled={busy}>
            {busy ? 'Saving…' : 'Go to dashboard'}
          </Button>
        )}
      </div>
      {user?.isGuest && (
        <p className="text-center text-xs text-muted dark:text-cream/55">
          You are in guest mode. Sign up from the header to sync this plan.
        </p>
      )}
    </div>
  );
}
