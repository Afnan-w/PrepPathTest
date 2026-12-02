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

const optionLetters = ['A', 'B', 'C', 'D'];

export function SampleQuestionDemo() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [running, setRunning] = useState(true);
  const question = QUESTIONS[index];

  useEffect(() => {
    const onVisibility = () =>
      setRunning(document.visibilityState === 'visible' && selected === null && secondsLeft > 0);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [selected, secondsLeft]);

  useEffect(() => {
    if (!running || selected !== null || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((seconds) => seconds - 1), 1000);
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
    <section id="sample" aria-labelledby="sample-title" className="px-3 py-14 sm:px-5 sm:py-16">
      <div className="relative overflow-hidden rounded-[2rem] bg-dark px-5 py-12 text-cream sm:rounded-[2.5rem] sm:px-10 sm:py-16 lg:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="pp-dots absolute -left-8 bottom-0 h-72 w-72 text-cream/20 opacity-20" />
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/25 blur-3xl" />
          <span className="absolute right-6 top-6 hidden h-20 w-20 rounded-full border-[10px] border-white/10 lg:block" />
        </div>

        <div className="relative grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="inline-flex items-center gap-2.5 font-accent text-[11px] font-bold uppercase tracking-[0.24em] text-primary-bright">
              <span className="h-px w-8 bg-primary" />
              60-second sample
            </p>
            <h2
              id="sample-title"
              className="pp-balance mt-5 font-display text-4xl font-extrabold leading-[0.98] tracking-tight sm:text-5xl"
            >
              Try one question. <span className="text-primary">No signup.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/65 sm:text-base">
              A tiny taste of the timed practice experience. Real tests include full sections, review,
              and detailed feedback on every answer.
            </p>

            <div className="mt-7 flex items-center gap-4">
              <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5">
                <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                  <path
                    d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(255,248,240,0.15)"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#D62839"
                    strokeWidth="2.4"
                    strokeDasharray={`${progress}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-center">
                  <div className="font-display text-2xl font-extrabold leading-none text-cream">{secondsLeft}</div>
                  <div className="mt-1 font-accent text-[9px] font-bold uppercase tracking-[0.18em] text-cream/50">
                    sec
                  </div>
                </div>
              </div>
              <div className="text-sm text-cream/60">
                <div className="inline-flex items-center gap-2 font-semibold text-cream">
                  <Clock3 className="h-4 w-4 text-primary" />
                  Timed practice preview
                </div>
                <p className="mt-1">The timer pauses when the tab is hidden.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-white/15 bg-cream p-5 text-ink shadow-lift sm:p-7">
            <div className="h-1.5 overflow-hidden rounded-full bg-cream-deep">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="rounded-full bg-primary-soft px-3 py-1 font-accent text-[10px] font-bold uppercase tracking-[0.14em] text-primary-dark">
                {question.skill}
              </span>
              <span className="font-accent text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                Question {index + 1} / {QUESTIONS.length}
              </span>
            </div>

            <p className="mt-5 font-secondary text-lg font-semibold leading-relaxed text-ink sm:text-xl">
              {question.prompt}
            </p>

            <div className="mt-5 space-y-2">
              {question.options.map((option, optionIndex) => {
                const isSelected = selected === optionIndex;
                const isAnswer = selected !== null && optionIndex === question.answer;
                const isWrong = isSelected && !correct;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => {
                      setSelected(optionIndex);
                      setRunning(false);
                    }}
                    className={[
                      'flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors',
                      isAnswer
                        ? 'border-2 border-[#2F7D5C] bg-[#EAF6EF] text-[#1E5A42]'
                        : '',
                      isWrong ? 'border-2 border-primary bg-primary-soft text-primary-dark' : '',
                      !isAnswer && !isWrong
                        ? 'border-line bg-white hover:border-primary/40 hover:bg-cream-deep/40'
                        : '',
                      selected !== null ? 'cursor-default' : '',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full font-accent text-[10px] font-bold',
                        isAnswer
                          ? 'bg-[#2F7D5C] text-white'
                          : isWrong
                            ? 'bg-primary text-white'
                            : 'bg-cream-deep text-muted',
                      ].join(' ')}
                    >
                      {optionLetters[optionIndex]}
                    </span>
                    <span className="leading-relaxed">{option}</span>
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div
                className={`mt-5 rounded-2xl p-4 text-sm ${
                  correct ? 'bg-[#EAF6EF] text-[#1E5A42]' : 'bg-primary-soft text-primary-dark'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {correct ? 'Correct — nice work' : 'Not quite'}
                </div>
                <p className="mt-1 leading-relaxed opacity-90">{question.explanation}</p>
              </div>
            )}

            {secondsLeft <= 0 && selected === null && (
              <div className="mt-5 rounded-2xl bg-[#FFF4DC] p-4 text-sm text-[#7A5A1A]">
                Time&apos;s up. Reset the timer or try another sample question.
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => reset(index)}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-ink transition-colors hover:border-primary/40 hover:bg-cream-deep"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              {QUESTIONS.map((q, qIndex) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => reset(qIndex)}
                  className={`rounded-full px-3 py-2 font-accent text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                    qIndex === index
                      ? 'bg-ink text-white'
                      : 'border border-line bg-white text-muted hover:bg-cream-deep hover:text-ink'
                  }`}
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
