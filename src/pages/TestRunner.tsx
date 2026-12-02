/* eslint-disable react-hooks/exhaustive-deps -- timers intentionally keyed by ids and read latest state from refs */
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Calculator as CalculatorIcon, CheckCircle2, Clock3, Flag, Volume2 } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { getPassage, getQuestion, getQuestionsByIds, getTest } from '../lib/content';
import { repo } from '../lib/db/repo';
import { isAnswerCorrect } from '../lib/scoring/ielts';
import { chooseAdaptiveNext, sectionAccuracy } from '../lib/scoring/sat';
import { cn, formatDuration, uid } from '../lib/utils';
import type { AttemptAnswer, TestAttempt } from '../lib/types';
import { Badge, Button, Card, Dialog, Input, ProgressBar, Spinner } from '../components/ui';
import { Calculator } from '../components/exam/Calculator';
import { MathText } from '../components/exam/MathText';

function emptyAnswer(questionId: string, timeSec = 0): AttemptAnswer {
  return { questionId, value: null, flagged: false, struck: [], timeSec };
}

export default function TestRunner() {
  const { testId } = useParams();
  const test = testId ? getTest(testId) : undefined;
  const { user } = useAuth();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [times, setTimes] = useState<Record<string, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [adaptiveNext, setAdaptiveNext] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showScript, setShowScript] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);

  const creatingRef = useRef(false);
  const submittedRef = useRef(false);
  const attemptRef = useRef<TestAttempt | null>(null);
  const tickRef = useRef(0);

  useEffect(() => {
    attemptRef.current = attempt;
  }, [attempt]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!test || creatingRef.current) return;
    creatingRef.current = true;
    void (async () => {
      let localId = localStorage.getItem('preppath-user-id');
      if (!localId) {
        localId = `anon_${Date.now()}`;
        localStorage.setItem('preppath-user-id', localId);
      }
      const userId = user?.id ?? localId;
      const existing = (await repo.listAttempts(userId)).find(
        (a) => a.testId === test.id && a.status === 'in-progress',
      );
      if (existing) {
        const initialTimes: Record<string, number> = {};
        Object.values(existing.answers).forEach((a) => {
          initialTimes[a.questionId] = a.timeSec ?? 0;
        });
        const section = test.sections.find((s) => s.id === existing.currentSectionId) ?? test.sections[0];
        const firstUnanswered = section.questionIds.findIndex((id) => !existing.answers[id]?.value);
        setTimes(initialTimes);
        setQuestionIndex(Math.max(0, firstUnanswered));
        setAttempt(existing);
        attemptRef.current = existing;
        return;
      }
      const first = test.sections[0];
      const created: TestAttempt = {
        id: uid('attempt'),
        userId,
        testId: test.id,
        startedAt: Date.now(),
        answers: {},
        sectionTimes: {},
        currentSectionId: first.id,
        status: 'in-progress',
        adaptivePath: [],
      };
      await repo.saveAttempt(created);
      setAttempt(created);
      attemptRef.current = created;
    })();
  }, [test, user?.id]);

  const section = test?.sections.find((s) => s.id === attempt?.currentSectionId) ?? test?.sections[0];
  const questions = section ? getQuestionsByIds(section.questionIds) : [];
  const question = questions[questionIndex] ?? questions[0];
  const elapsed = attempt && section ? (attempt.sectionTimes[section.id] ?? 0) : 0;
  const remaining = section ? Math.max(0, section.durationSec - elapsed) : 0;

  function updateAttempt(mutator: (current: TestAttempt) => TestAttempt) {
    setAttempt((previous) => {
      if (!previous) return previous;
      const next = mutator(previous);
      attemptRef.current = next;
      void repo.saveAttempt(next);
      return next;
    });
  }

  function currentAnswer(qid: string): AttemptAnswer {
    return attempt?.answers[qid] ?? emptyAnswer(qid, times[qid] ?? 0);
  }

  function setAnswer(value: string) {
    if (!question) return;
    const qid = question.id;
    updateAttempt((current) => ({
      ...current,
      answers: {
        ...current.answers,
        [qid]: {
          ...(current.answers[qid] ?? emptyAnswer(qid, times[qid] ?? 0)),
          value,
          timeSec: times[qid] ?? 0,
        },
      },
    }));
  }

  function toggleFlag() {
    if (!question) return;
    const qid = question.id;
    updateAttempt((current) => {
      const base = current.answers[qid] ?? emptyAnswer(qid);
      return {
        ...current,
        answers: { ...current.answers, [qid]: { ...base, flagged: !base.flagged } },
      };
    });
  }

  function toggleStrike(option: string) {
    if (!question) return;
    const qid = question.id;
    updateAttempt((current) => {
      const base = current.answers[qid] ?? emptyAnswer(qid);
      const struck = base.struck.includes(option)
        ? base.struck.filter((item) => item !== option)
        : [...base.struck, option];
      return { ...current, answers: { ...current.answers, [qid]: { ...base, struck } } };
    });
  }

  useEffect(() => {
    if (!attempt || !question || !section || submittedRef.current || attempt.status === 'completed') return;
    const timer = window.setInterval(() => {
      setAttempt((previous) => {
        if (!previous) return previous;
        const next: TestAttempt = {
          ...previous,
          sectionTimes: {
            ...previous.sectionTimes,
            [section.id]: (previous.sectionTimes[section.id] ?? 0) + 1,
          },
        };
        attemptRef.current = next;
        return next;
      });
      setTimes((previous) => ({ ...previous, [question.id]: (previous[question.id] ?? 0) + 1 }));
      tickRef.current += 1;
      if (tickRef.current % 5 === 0 && attemptRef.current) void repo.saveAttempt(attemptRef.current);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempt?.id, attempt?.status, question?.id, section?.id]);

  async function finish() {
    const current = attemptRef.current;
    if (!current || submittedRef.current) return;
    submittedRef.current = true;
    const completed: TestAttempt = {
      ...current,
      status: 'completed',
      completedAt: Date.now(),
    };
    await repo.saveAttempt(completed);
    setAttempt(completed);
    attemptRef.current = completed;
    setConfirmOpen(false);

    const wrong = Object.values(completed.answers)
      .map((answer) => ({ answer, question: getQuestion(answer.questionId) }))
      .filter(({ answer, question: q }) => q && !isAnswerCorrect(answer.value, q.answer))
      .map(({ question: q }) => ({
        id: uid('mistake'),
        userId: completed.userId,
        questionId: q!.id,
        attemptId: completed.id,
        createdAt: Date.now(),
        reviewed: false,
      }));
    if (wrong.length > 0) await repo.addMistakes(wrong);

    if (test?.adaptive && section) {
      const stats = sectionAccuracy(completed, getQuestionsByIds(section.questionIds), section.section);
      const next = chooseAdaptiveNext(test, stats.accuracy);
      setNotice(`Module 1 accuracy: ${stats.accuracy}%.`);
      if (next) {
        setAdaptiveNext(next);
        return;
      }
    }
    navigate(`/results/${completed.id}`);
  }

  useEffect(() => {
    if (attempt && remaining <= 0 && !submittedRef.current) {
      setNotice('Time is up. Submitting your answers…');
      void finish();
    }
  }, [remaining, attempt?.id]);

  async function continueAdaptive() {
    const current = attemptRef.current;
    if (!current || !adaptiveNext) return;
    const nextTest = getTest(adaptiveNext);
    if (!nextTest) return;
    const nextAttempt: TestAttempt = {
      id: uid('attempt'),
      userId: current.userId,
      testId: nextTest.id,
      startedAt: Date.now(),
      answers: {},
      sectionTimes: {},
      currentSectionId: nextTest.sections[0].id,
      status: 'in-progress',
      adaptivePath: [...current.adaptivePath, current.id],
    };
    await repo.saveAttempt(nextAttempt);
    navigate(`/tests/${nextTest.id}`);
  }

  function speakScript() {
    if (!question?.audioScript) return;
    if (!('speechSynthesis' in window)) {
      setNotice('Speech synthesis is not supported in this browser. You can read the transcript instead.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(question.audioScript);
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  if (!test) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="text-xl font-bold">Test not found</h1>
        <Link to="/tests" className="mt-3 inline-block text-brand-700 underline dark:text-brand-300">
          Back to tests
        </Link>
      </Card>
    );
  }

  if (!attempt || !section || !question) {
    return <Spinner label="Preparing your test…" />;
  }

  if (adaptiveNext) {
    const nextTest = getTest(adaptiveNext);
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-brand-600" />
        <h1 className="text-2xl font-bold">Module 1 complete</h1>
        <p className="mt-2 text-sm text-muted dark:text-cream/60">{notice}</p>
        <p className="mt-2 text-sm">
          Your next module: <strong>{nextTest?.title ?? adaptiveNext}</strong>
        </p>
        <Button className="mt-5" onClick={() => void continueAdaptive()}>
          Continue to Module 2
        </Button>
      </Card>
    );
  }

  const answer = currentAnswer(question.id);
  const passage = getPassage(question.passageId);
  const answeredCount = questions.filter((q) => Boolean(attempt.answers[q.id]?.value)).length;
  const valueText = Array.isArray(answer.value)
    ? answer.value.join(', ')
    : (answer.value ?? '');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white p-4 shadow-card dark:border-white/10 dark:bg-dark-soft">
        <div>
          <p className="font-accent text-[10px] font-bold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">
            Exam in progress
          </p>
          <h1 className="mt-1 font-display text-xl font-extrabold tracking-tight sm:text-2xl">{test.title}</h1>
          <p className="text-xs text-muted dark:text-cream/55">{section.label} · {section.section.toUpperCase()}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone={remaining < 60 ? 'red' : 'slate'} className="font-mono">
            <Clock3 className="mr-1 h-3.5 w-3.5" /> {formatDuration(remaining)}
          </Badge>
          <Button size="sm" variant="secondary" onClick={() => setConfirmOpen(true)}>
            Submit
          </Button>
        </div>
      </div>

      <ProgressBar value={(answeredCount / questions.length) * 100} />
      {notice && <p className="text-sm text-amber-700 dark:text-amber-300">{notice}</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-4">
          {passage && (
            <details open className="rounded-2xl border border-line bg-white p-4 dark:border-white/10 dark:bg-dark-soft">
              <summary className="cursor-pointer font-semibold">{passage.title} · {passage.wordCount} words</summary>
              <div className="prose-preppath mt-3 max-h-80 overflow-y-auto text-sm">
                {passage.text.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </details>
          )}

          {question.audioScript && (
            <Card className="flex flex-wrap items-center gap-3 p-4">
              <Button size="sm" onClick={speakScript}>
                <Volume2 className="h-4 w-4" /> Play script
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShowScript((value) => !value)}>
                {showScript ? 'Hide transcript' : 'Reveal transcript'}
              </Button>
              {showScript && <p className="w-full text-sm leading-6 text-muted dark:text-cream/60">{question.audioScript}</p>}
            </Card>
          )}

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Badge tone="slate">Question {questionIndex + 1} of {questions.length}</Badge>
              <Button variant={answer.flagged ? 'primary' : 'ghost'} size="sm" onClick={toggleFlag}>
                <Flag className="h-4 w-4" /> {answer.flagged ? 'Flagged' : 'Flag'}
              </Button>
            </div>
            <div className="text-base font-medium leading-7">
              <MathText text={question.prompt} />
            </div>

            {question.options ? (
              <div className="mt-5 space-y-2">
                {question.options.map((option) => {
                  const selected = Array.isArray(answer.value)
                    ? answer.value.includes(option)
                    : answer.value === option;
                  const struck = answer.struck.includes(option);
                  return (
                    <div
                      key={option}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border p-2 transition',
                        selected
                          ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30'
                          : 'border-line dark:border-white/15',
                      )}
                    >
                      <button
                        type="button"
                        className="flex-1 text-left text-sm"
                        aria-pressed={selected}
                        onClick={() => setAnswer(option)}
                      >
                        <span className={cn(struck && 'line-through opacity-60')}>{option}</span>
                      </button>
                      <button
                        type="button"
                        className="rounded px-2 py-1 text-xs text-muted dark:text-cream/55 hover:bg-cream-deep dark:hover:bg-white/15"
                        aria-label={`${struck ? 'Remove strikethrough from' : 'Strikethrough'} ${option}`}
                        onClick={() => toggleStrike(option)}
                      >
                        S
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5">
                <label htmlFor="answer-input" className="mb-1 block text-xs text-muted dark:text-cream/55">
                  {question.type === 'grid-in' ? 'Enter a number only' : 'Type your answer'}
                </label>
                <Input
                  id="answer-input"
                  value={valueText}
                  inputMode={question.type === 'grid-in' ? 'numeric' : 'text'}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Your answer"
                />
              </div>
            )}

            <div className="mt-6 flex items-center justify-between">
              <Button
                variant="secondary"
                disabled={questionIndex === 0}
                onClick={() => setQuestionIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-muted dark:text-cream/55">{formatDuration(times[question.id] ?? 0)} on this question</span>
              {questionIndex < questions.length - 1 ? (
                <Button onClick={() => setQuestionIndex((i) => i + 1)}>Next</Button>
              ) : (
                <Button onClick={() => setConfirmOpen(true)}>Finish</Button>
              )}
            </div>
          </Card>

          {section.section === 'math' && showCalculator && (
            <div className="flex justify-center">
              <Calculator onClose={() => setShowCalculator(false)} />
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Navigator</h2>
            <div className="grid grid-cols-5 gap-1.5" aria-label="Question navigator">
              {questions.map((item, index) => {
                const itemAnswer = attempt.answers[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setQuestionIndex(index)}
                    aria-label={`Go to question ${index + 1}${itemAnswer?.flagged ? ', flagged' : ''}`}
                    aria-current={index === questionIndex ? 'true' : undefined}
                    className={cn(
                      'grid h-9 place-items-center rounded-lg border text-xs font-semibold',
                      index === questionIndex
                        ? 'border-brand-700 ring-2 ring-brand-600/30'
                        : 'border-line dark:border-white/15',
                      itemAnswer?.value && 'bg-brand-600 text-white',
                      itemAnswer?.flagged && 'ring-2 ring-amber-400',
                    )}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted dark:text-cream/55">
              <p>● Answered</p>
              <p>○ Not answered</p>
              <p className="text-amber-700 dark:text-amber-300">Ring = flagged</p>
            </div>
          </Card>

          {section.section === 'math' && (
            <Card className="p-4">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setShowCalculator((value) => !value)}
              >
                <CalculatorIcon className="h-4 w-4" />
                {showCalculator ? 'Hide calculator' : 'Show calculator'}
              </Button>
            </Card>
          )}

          <Card className="p-4 text-xs text-muted dark:text-cream/55">
            Answers save automatically. Refreshing this page will resume the test.
          </Card>
        </aside>
      </div>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Submit this test?">
        <p className="text-sm text-muted dark:text-cream/60">
          You answered {answeredCount} of {questions.length} questions. You cannot change answers after submitting.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Keep working</Button>
          <Button onClick={() => void finish()}>Submit test</Button>
        </div>
      </Dialog>
    </div>
  );
}
