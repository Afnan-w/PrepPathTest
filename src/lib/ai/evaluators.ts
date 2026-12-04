import { askAI, systemPrompt } from './index';
import { edgeProvider } from './providers';
import { hashString } from '../utils';
import { repo } from '../db/repo';
import { uid } from '../utils';
import type {
  ContentDraft,
  Question,
  SpeakingSubmission,
  WritingSubmission,
} from '../types';

function parse<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

export interface WritingEvaluation {
  criteria: Record<string, number>;
  band: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  corrections: Array<{ original: string; suggestion: string }>;
  improvedSample: string;
}

export interface SpeakingEvaluation {
  criteria: Record<string, number>;
  band: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export async function evaluateWriting(submission: WritingSubmission): Promise<WritingEvaluation> {
  const wordCount = submission.text.trim().split(/\s+/).filter(Boolean).length;
  const prompt = `Task: ${submission.task}\nQuestion: ${submission.prompt}\nWord count: ${wordCount}\n\nAnswer:\n${submission.text}`;
  const result = await askAI({
    kind: 'writing',
    messages: [
      {
        role: 'system',
        content: `${systemPrompt('writing')} Score the four official IELTS criteria: Task Response or Task Achievement, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy. Return band, criteria, strengths, weaknesses, recommendations, corrections and improvedSample.`,
      },
      { role: 'user', content: prompt },
    ],
    cacheKey: `writing:${hashString(submission.text)}`,
  });
  return parse<WritingEvaluation>(result.text, {
    criteria: { taskResponse: 6, coherence: 6, lexical: 6, grammar: 6 },
    band: 6,
    strengths: ['Answer submitted'],
    weaknesses: ['Automatic evaluation unavailable'],
    recommendations: ['Review the official IELTS band descriptors'],
    corrections: [],
    improvedSample: submission.text,
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function band(value: number): number {
  return Math.round(clamp(value, 1, 9) * 2) / 2;
}

function localSpeakingEvaluation(submission: SpeakingSubmission): SpeakingEvaluation {
  const words = submission.transcript.trim().split(/\s+/).filter(Boolean);
  const count = words.length;
  const lower = words.map((word) => word.toLowerCase().replace(/[^a-z']/g, ''));
  const unique = new Set(lower.filter(Boolean));
  const sentences = submission.transcript
    .split(/[.!?]+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.split(/\s+/).filter(Boolean).length > 1);
  const averageSentence = count / Math.max(sentences.length, 1);

  const targets: Record<SpeakingSubmission['part'], { min: number; max: number }> = {
    1: { min: 35, max: 90 },
    2: { min: 160, max: 260 },
    3: { min: 55, max: 140 },
  };
  const target = targets[submission.part];
  const coverage = count >= target.min && count <= target.max ? 1 : count < target.min ? count / target.min : target.max / count;

  const markers = [
    'because', 'so', 'also', 'however', 'for example', 'in addition', 'on the other hand',
    'actually', 'well', 'i mean', 'especially', 'as a result', 'in my opinion',
  ];
  const markerCount = markers.filter((marker) => submission.transcript.toLowerCase().includes(marker)).length;
  const repeated = lower.filter((word, index) => index > 0 && word === lower[index - 1] && word.length > 2).length;
  const longWords = words.filter((word) => word.replace(/[^a-z']/gi, '').length >= 7).length;
  const lexicalVariety = count ? unique.size / count : 0;

  const fluencyBase = 4.5 + coverage * 2.5 + clamp(markerCount, 0, 4) * 0.2 + clamp(averageSentence / 18, 0, 1) * 0.4;
  const lexicalBase = 4.5 + clamp(lexicalVariety, 0, 0.8) * 3 + (longWords / Math.max(count, 1)) * 3 + clamp(markerCount, 0, 4) * 0.15;
  const grammarBase = 4.5 + clamp(sentences.length / (submission.part === 2 ? 8 : 4), 0, 1) * 1.5 +
    clamp(averageSentence / 20, 0, 1) * 1 + clamp(markerCount, 0, 4) * 0.25 - repeated * 0.2;
  const pronunciationBase = 5 + coverage * 1.5 + clamp(averageSentence / 16, 0, 1) * 1.5 + clamp(markerCount, 0, 3) * 0.2 - repeated * 0.15;

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  if (coverage >= 0.9) strengths.push(`Answer length is appropriate for Part ${submission.part}.`);
  else if (count < target.min) weaknesses.push(`Answer is short for Part ${submission.part} (${count} words; aim for ${target.min}–${target.max}).`);
  else weaknesses.push(`Answer is longer than needed for Part ${submission.part}; practise being concise.`);

  if (unique.size > 20) strengths.push(`Good range of vocabulary (${unique.size} different words).`);
  else weaknesses.push('Vocabulary is repetitive; prepare topic collocations for common themes.');

  if (sentences.length >= (submission.part === 2 ? 6 : 3)) strengths.push('Ideas are organised into clear sentences.');
  else weaknesses.push('Use more complete sentences to connect your ideas.');

  if (markerCount >= 2) strengths.push('Uses linking language to guide the listener.');
  else weaknesses.push('Add simple linkers such as “because”, “for example” and “as a result”.');

  if (repeated > 1) weaknesses.push('Several repeated words suggest hesitation; slow down and plan the key idea first.');
  if (averageSentence > 28) weaknesses.push('Some sentences are very long; split them for clarity.');
  if (coverage >= 0.9 && markerCount >= 2) recommendations.push('Keep this structure and add one specific example.');
  recommendations.push(`Practise one Part ${submission.part} answer with a timer this week.`);
  if (count < target.min) recommendations.push(`Extend your answer with a reason and an example until you reach ${target.min} words.`);
  if (markerCount < 2) recommendations.push('Learn five linkers and use at least two in every answer.');

  const criteria = {
    fluency: band(fluencyBase),
    lexical: band(lexicalBase),
    grammar: band(grammarBase),
    pronunciation: band(pronunciationBase),
  };
  const overall = (criteria.fluency + criteria.lexical + criteria.grammar + criteria.pronunciation) / 4;

  return {
    criteria,
    band: band(overall),
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
    recommendations: recommendations.slice(0, 4),
  };
}

function validSpeakingEvaluation(value: unknown): value is SpeakingEvaluation {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<SpeakingEvaluation>;
  const keys = ['fluency', 'lexical', 'grammar', 'pronunciation'] as const;
  const valuesValid = keys.every((key) => {
    const score = item.criteria?.[key];
    return typeof score === 'number' && Number.isFinite(score) && score >= 1 && score <= 9;
  });
  const arrayValid = (input: unknown) => Array.isArray(input) && input.every((entry) => typeof entry === 'string' && Boolean(entry.trim()));
  return valuesValid && typeof item.band === 'number' && item.band >= 1 && item.band <= 9 &&
    arrayValid(item.strengths) && arrayValid(item.weaknesses) && arrayValid(item.recommendations);
}

export async function evaluateSpeaking(submission: SpeakingSubmission): Promise<SpeakingEvaluation> {
  const local = localSpeakingEvaluation(submission);
  try {
    const result = await askAI({
      kind: 'speaking',
      messages: [
        {
          role: 'system',
          content: `${systemPrompt('speaking')} Estimate IELTS bands for fluency, lexical, grammar and pronunciation from the transcript only. Be specific and realistic. Return keys: band, criteria {fluency, lexical, grammar, pronunciation}, strengths, weaknesses, recommendations (arrays of 2-4 short sentences).`,
        },
        {
          role: 'user',
          content: `Part ${submission.part}\nQuestion: ${submission.prompt}\nWord count: ${submission.transcript.trim().split(/\s+/).filter(Boolean).length}\nTranscript: ${submission.transcript}`,
        },
      ],
      cacheKey: `speaking:v2:${hashString(`${submission.part}:${submission.transcript}`)}`,
    });
    if (result.provider === 'cache' || result.provider === edgeProvider.name) {
      const parsed = parse<unknown>(result.text, null);
      if (validSpeakingEvaluation(parsed)) return parsed;
    }
  } catch {
    // The local evaluator below always returns useful transcript-based feedback.
  }
  return local;
}

export async function explainQuestion(question: Question) {
  const result = await askAI({
    kind: 'explanation',
    messages: [
      {
        role: 'system',
        content: `${systemPrompt('explanation')} Explain why the given answer is correct in two or three sentences and give one study tip.`,
      },
      { role: 'user', content: JSON.stringify(question) },
    ],
    cacheKey: `explanation:${question.id}`,
  });
  return parse<{ explanation: string; tip: string }>(result.text, {
    explanation: question.explanation,
    tip: 'Review the relevant lesson in the General Trainer.',
  });
}



export async function generateQuestionDraft(tags: {
  exam: ContentDraft['exam'];
  section: ContentDraft['section'];
  type: ContentDraft['type'];
  difficulty: ContentDraft['difficulty'];
  topic: string;
}): Promise<ContentDraft> {
  const result = await askAI({
    kind: 'generate',
    messages: [
      {
        role: 'system',
        content: `${systemPrompt('generate')} Create ONE fully original question. Never copy official IELTS, SAT, Cambridge or College Board material.`,
      },
      { role: 'user', content: JSON.stringify(tags) },
    ],
  });
  const parsed = parse<Omit<ContentDraft, 'id' | 'status' | 'createdAt'>>(result.text, {
    ...tags,
    prompt: 'Original question about a city library programme.',
    options: ['A new service', 'A price change', 'A closure', 'A sports event'],
    answer: 'A new service',
    explanation: 'The passage describes a new community service.',
  });
  const draft: ContentDraft = {
    ...parsed,
    id: uid('draft'),
    status: 'draft',
    createdAt: Date.now(),
  };
  await repo.saveDraft(draft);
  return draft;
}
