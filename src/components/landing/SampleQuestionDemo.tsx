import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock3, RotateCcw, XCircle } from 'lucide-react';

type SampleQuestion = {
  id: string;
  skill: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const QUESTIONS: SampleQuestion[] = [
  {
    id: 'q1',
    skill: 'Reading',
    prompt: 'In an IELTS True/False/Not Given task, what does "Not Given" mean?',
    options: [
      'The statement is false in the passage',
      'The passage does not include enough information to decide',
      'The statement is partly true',
      'The answer depends on your opinion',
    ],
    answer: 1,
    explanation: '“Not Given” means the passage neither confirms nor contradicts the statement.',
  },
  {
    id: 'q2',
    skill: 'SAT Math',
    prompt: 'If 3x + 5 = 20, what is the value of x?',
    options: ['3', '4', '5', '15'],
    answer: 2,
    explanation: 'Subtract 5 to get 3x = 15, then divide by 3 to get x = 5.',
  },
  {
    id: 'q3',
    skill: 'Listening',
    prompt: 'What is the best strategy before an IELTS listening recording starts?',
    options: [
      'Ignore the questions and just listen',
      'Read the questions and predict the type of answer needed',
      'Write full sentences immediately',
      'Wait until the end to look at questions',
    ],
    answer: 1,
    explanation: 'Previewing questions helps you listen for specific details and answer types.',
  },
];

export function SampleQuestionDemo() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(true);
  const question = QUESTIONS[index];

  useEffect(() => {
    const onVisibility = () => setRunning(document.visibilityState === 'visible' && selected === null && secondsLeft > 0);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [selected, secondsLeft]);

  useEffect(() => {
    if (!running || selected !== null || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [running, selected, secondsLeft]);

  const progress = useMemo(() => (secondsLeft / 60) * 100, [secondsLeft]);
  const correct = selected === question.answer;

  const reset = (nextIndex = index) => {
    setIndex(nextIndex);
    setSelected(null);
    setSecondsLeft(60);
    setRunning(document.visibilityState === 'visible');
  };

  return (
    <section id="sample" className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--pp-teal)]">60-second sample</p>
            <h2 className="mt-4 text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Try a quick question, <em className="font-normal italic text-[var(--pp-teal-dark)]">no signup needed.</em>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--pp-muted)]">
              A tiny preview of the calm, timed practice experience. Real tests include full sections, review, and detailed feedback.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <div className="relative grid h-20 w-20 place-items-center rounded-full bg-white/70 border border-[var(--pp-line)]">
                <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                  <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(20,32,30,0.12)" strokeWidth="2.2" />
                  <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--pp-teal)" strokeWidth="2.2" strokeDasharray={`${progress}, 100`} strokeLinecap="round" />
                </svg>
                <div className="text-center">
                  <div className="text-lg font-semibold text-[var(--pp-ink)]">{secondsLeft}</div>
                  <div className="text-[10px] uppercase tracking-wider text-[var(--pp-muted)]">sec</div>
                </div>
              </div>
              <div className="text-sm text-[var(--pp-muted)]">
                <div className="inline-flex items-center gap-2 font-medium text-[var(--pp-ink)]"><Clock3 className="h-4 w-4 text-[var(--pp-teal)]" /> Timed practice preview</div>
                <p>Timer pauses when the tab is hidden.</p>
              </div>
            </div>
          </div>

          <div className="pp-glass rounded-[var(--pp-radius-panel)] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-[var(--pp-radius-pill)] bg-[var(--pp-teal-soft)] px-3 py-1 text-xs font-medium text-[var(--pp-teal-dark)]">{question.skill}</span>
              <span className="text-xs text-[var(--pp-muted)]">Question {index + 1} / {QUESTIONS.length}</span>
            </div>
            <p className="mt-5 text-xl leading-relaxed text-[var(--pp-ink)]">{question.prompt}</p>
            <div className="mt-5 space-y-2">
              {question.options.map((opt, i) => {
                const isSelected = selected === i;
                const isAnswer = selected !== null && i === question.answer;
                const isWrong = isSelected && !correct;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => { setSelected(i); setRunning(false); }}
                    className={[
                      'w-full rounded-[16px] border px-4 py-3 text-left text-sm transition',
                      isAnswer ? 'border-[rgba(15,118,110,0.35)] bg-[var(--pp-teal-soft)] text-[var(--pp-ink)]' : '',
                      isWrong ? 'border-red-200 bg-red-50 text-red-900' : '',
                      !isAnswer && !isWrong ? 'border-[var(--pp-line)] bg-white/60 hover:bg-white' : '',
                      selected !== null ? 'cursor-default' : '',
                    ].join(' ')}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className={`mt-5 rounded-[16px] p-4 text-sm ${correct ? 'bg-[var(--pp-teal-soft)] text-[var(--pp-teal-dark)]' : 'bg-[#fff1ef] text-[#7a2e2e]'}`}>
                <div className="flex items-center gap-2 font-medium">
                  {correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {correct ? 'Correct' : 'Not quite'}
                </div>
                <p className="mt-1 leading-relaxed">{question.explanation}</p>
              </div>
            )}
            {secondsLeft <= 0 && selected === null && (
              <div className="mt-5 rounded-[16px] bg-[#fff7e6] p-4 text-sm text-[#7a5a1a]">
                Time&apos;s up. Try again or move to the next sample.
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={() => reset(index)} className="inline-flex items-center gap-2 rounded-[var(--pp-radius-pill)] border border-[var(--pp-line)] bg-white/70 px-4 py-2 text-sm hover:bg-white">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
              {QUESTIONS.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => reset(i)}
                  className={`rounded-[var(--pp-radius-pill)] px-3 py-2 text-xs font-medium ${i === index ? 'bg-[var(--pp-ink)] text-white' : 'bg-white/60 text-[var(--pp-muted)] hover:bg-white'}`}
                >
                  {q.skill}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
