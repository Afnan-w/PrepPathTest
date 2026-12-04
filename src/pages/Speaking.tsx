/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Mic, Square, Timer, Upload, Volume2, X } from 'lucide-react';
import { appConfig } from '../config/app.config';
import { evaluateSpeaking, type SpeakingEvaluation } from '../lib/ai/evaluators';
import { getSpeakingPrompts } from '../lib/content';
import { repo } from '../lib/db/repo';
import { formatDuration, uid } from '../lib/utils';
import type { SpeakingSubmission } from '../lib/types';
import { Badge, Button, Card, SectionHeading, Select, Textarea } from '../components/ui';

interface RecognitionResult {
  transcript: string;
}
interface RecognitionEvent {
  results: ArrayLike<ArrayLike<RecognitionResult>>;
}
interface RecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}
type RecognitionConstructor = new () => RecognitionInstance;
type Phase = 'idle' | 'prep' | 'speak' | 'done';

function getRecognition(): RecognitionConstructor | null {
  const scope = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export default function Speaking() {
  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [promptId, setPromptId] = useState('');
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [phaseRemaining, setPhaseRemaining] = useState(0);
  const [result, setResult] = useState<SpeakingEvaluation | null>(null);
  const [busy, setBusy] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioDurationSec, setAudioDurationSec] = useState(0);

  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>('idle');
  const speechTimerRef = useRef<number | null>(null);
  const speechAutoStartRef = useRef(false);

  const prompts = useMemo(() => getSpeakingPrompts(part), [part]);
  const prompt = prompts.find((p) => p.id === promptId) ?? prompts[0];

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setPromptId(getSpeakingPrompts(part)[0]?.id ?? '');
    setResult(null);
    setPhase('idle');
    setPhaseRemaining(0);
    stopRecording();
    clearAudio();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, [part]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.getVoices();
    const loadVoices = () => synth.getVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => synth.removeEventListener?.('voiceschanged', loadVoices);
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  function clearAudio() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setAudioDurationSec(0);
  }

  function startRecording() {
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    speechAutoStartRef.current = false;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (audioUrl) clearAudio();

    const Recognition = getRecognition();
    if (!Recognition) {
      setNotice('Speech recognition is not supported here. Type your answer below instead.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i += 1) {
        text += `${event.results[i][0].transcript} `;
      }
      setTranscript(text.trim());
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setNotice('Microphone access failed. You can type your answer instead.');
    };
    try {
      recognition.start();
    } catch {
      setNotice('Microphone could not start. Check browser permissions or type your answer instead.');
      return;
    }
    recognitionRef.current = recognition;
    startedAtRef.current = Date.now();
    setListening(true);
    setNotice(null);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    speechAutoStartRef.current = false;
    setListening(false);
  }

  function speakPrompt(autoStartRecording = false) {
    if (!prompt) return;
    if (speechTimerRef.current !== null) window.clearTimeout(speechTimerRef.current);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      if (autoStartRecording) startRecording();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(prompt.prompt);
    utterance.lang = 'en-US';
    utterance.rate = 1;

    speechAutoStartRef.current = autoStartRecording;
    utterance.onend = () => {
      const shouldStart = speechAutoStartRef.current;
      speechAutoStartRef.current = false;
      if (shouldStart && phaseRef.current === 'speak') startRecording();
    };
    utterance.onerror = () => {
      speechAutoStartRef.current = false;
      if (autoStartRecording && phaseRef.current === 'speak') startRecording();
    };

    // Chrome can stutter if speak() follows cancel() in the same tick.
    speechTimerRef.current = window.setTimeout(() => {
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((item) => item.lang.toLowerCase() === 'en-us') ??
        voices.find((item) => item.lang.toLowerCase().startsWith('en'));
      if (voice) utterance.voice = voice;
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
      speechTimerRef.current = null;
    }, 150);
  }

  function handleAudioFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    stopRecording();
    clearAudio();
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setTranscript('');
    setResult(null);
    setNotice('Audio loaded on this device. Add the transcript below to get feedback.');
    event.target.value = '';
  }

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return;
    const timer = window.setInterval(() => setPhaseRemaining((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phaseRemaining !== 0) return;
    if (phase === 'prep') {
      setPhase('speak');
      setPhaseRemaining(120);
      speakPrompt(true);
    } else if (phase === 'speak') {
      setPhase('done');
      stopRecording();
    }
  }, [phaseRemaining, phase]);

  async function evaluate() {
    if (!prompt || !transcript.trim()) return;
    setBusy(true);
    setNotice(null);
    const submission: SpeakingSubmission = {
      id: uid('speaking'),
      userId: localStorage.getItem('preppath-user-id'),
      part,
      prompt: prompt.prompt,
      transcript,
      durationSec:
        audioDurationSec || (startedAtRef.current ? Math.round((Date.now() - startedAtRef.current) / 1000) : 0),
      createdAt: Date.now(),
    };
    try {
      await repo.saveSpeaking(submission);
      const evaluation = await evaluateSpeaking(submission);
      setResult(evaluation);
      await repo.saveFeedback({
        id: uid('report'),
        kind: 'speaking',
        sourceId: submission.id,
        userId: submission.userId,
        scoreLabel: 'Estimated speaking band',
        scoreValue: evaluation.band,
        criteria: evaluation.criteria,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
        recommendations: evaluation.recommendations,
        createdAt: Date.now(),
      });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Evaluation failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Speaking practice"
        subtitle="Part 1, cue-card Part 2 and Part 3 with browser speech tools."
        action={<Badge tone="amber">Estimate only</Badge>}
      />

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((value) => (
            <Button key={value} variant={part === value ? 'primary' : 'secondary'} onClick={() => setPart(value)}>
              Part {value}
            </Button>
          ))}
        </div>

        <label className="block text-sm font-medium">
          Question
          <Select value={prompt.id} onChange={(event) => setPromptId(event.target.value)}>
            {prompts.map((item) => (
              <option key={item.id} value={item.id}>{item.prompt.slice(0, 80)}…</option>
            ))}
          </Select>
        </label>

        <p className="rounded-xl bg-cream p-4 text-sm dark:bg-white/10">{prompt.prompt}</p>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => speakPrompt()}>
            <Volume2 className="h-4 w-4" /> Hear examiner
          </Button>
          {part === 2 && phase !== 'prep' && phase !== 'speak' && (
            <Button
              onClick={() => {
                stopRecording();
                clearAudio();
                setPhase('prep');
                setPhaseRemaining(60);
                setTranscript('');
                setResult(null);
              }}
            >
              <Timer className="h-4 w-4" /> {phase === 'done' ? 'Restart cue card' : 'Start cue card (1 min prep + 2 min answer)'}
            </Button>
          )}
          {!listening ? (
            <Button onClick={startRecording}><Mic className="h-4 w-4" /> Start recording</Button>
          ) : (
            <Button variant="danger" onClick={stopRecording}><Square className="h-4 w-4" /> Stop recording</Button>
          )}
        </div>

        {phase !== 'idle' && (
          <p className="rounded-lg bg-brand-50 p-3 text-sm font-medium text-brand-900 dark:bg-brand-900/30 dark:text-brand-100">
            {phase === 'prep' && `Preparation time: ${formatDuration(phaseRemaining)}`}
            {phase === 'speak' && `Speaking time: ${formatDuration(phaseRemaining)}`}
            {phase === 'done' && 'Cue-card timer complete.'}
          </p>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="audio-upload">
            <span className="flex items-center gap-2">
              <Upload className="h-4 w-4" /> Upload your answer (audio, optional)
            </span>
            <input
              id="audio-upload"
              type="file"
              accept="audio/*"
              onChange={handleAudioFile}
              className="mt-1 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-brand-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
          </label>
          {audioUrl && (
            <div className="flex items-center gap-2 rounded-xl border border-line p-3 dark:border-white/15">
              <audio
                controls
                src={audioUrl}
                onLoadedMetadata={(event) => setAudioDurationSec(Math.round(event.currentTarget.duration || 0))}
                className="min-w-0 flex-1"
                aria-label="Your uploaded answer"
              />
              <Button variant="ghost" size="sm" onClick={clearAudio} aria-label="Remove uploaded audio">
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          <p className="text-xs text-muted dark:text-cream/55">
            Audio stays on your device. Feedback is calculated from your transcript — type or dictate what you
            said if recognition missed words.
          </p>
        </div>

        <label className="block text-sm font-medium">
          Transcript (edit if recognition missed words)
          <Textarea
            value={transcript}
            onChange={(event) => setTranscript(event.target.value)}
            rows={8}
            placeholder="Your spoken answer will appear here, or type it manually."
            aria-label="Speaking transcript"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted dark:text-cream/55">
            {transcript.trim().split(/\s+/).filter(Boolean).length} words
            {audioDurationSec > 0 && ` · ${formatDuration(audioDurationSec)} audio`}
          </p>
          <Button onClick={() => void evaluate()} disabled={busy || !transcript.trim()}>
            {busy ? 'Evaluating…' : 'Get feedback'}
          </Button>
        </div>
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
          {appConfig.aiNotice} Pronunciation is estimated from your transcript, not from a paid speech-scoring
          service.
        </p>
        {notice && <p className="text-sm text-amber-700 dark:text-amber-300">{notice}</p>}
      </Card>

      {result && (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Speaking feedback</h2>
            <Badge tone="green">Estimated band {result.band}</Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(result.criteria).map(([key, value]) => (
              <div key={key} className="rounded-xl border border-line p-3 dark:border-white/15">
                <p className="text-xs capitalize text-muted dark:text-cream/55">{key}</p>
                <p className="text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>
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
              <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-300">Recommendations</h3>
              {result.recommendations.map((item) => <p key={item} className="text-sm">• {item}</p>)}
            </div>
          </div>
          <p className="flex items-center gap-2 text-sm text-muted dark:text-cream/60">
            <Bot className="h-4 w-4" /> Record again next week and compare your bands.
          </p>
          <Link to="/trainer?generate=1" className="inline-block">
            <Button variant="secondary">Add speaking goals to my plan</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
