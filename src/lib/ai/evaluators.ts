import { askAI, systemPrompt } from './index';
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

export async function evaluateSpeaking(submission: SpeakingSubmission): Promise<SpeakingEvaluation> {
  const result = await askAI({
    kind: 'speaking',
    messages: [
      {
        role: 'system',
        content: `${systemPrompt('speaking')} Give estimated bands for fluency, lexical, grammar and pronunciation, plus strengths, weaknesses and recommendations.`,
      },
      {
        role: 'user',
        content: `Part ${submission.part}\nQuestion: ${submission.prompt}\nTranscript: ${submission.transcript}`,
      },
    ],
    cacheKey: `speaking:${hashString(submission.transcript)}`,
  });
  return parse<SpeakingEvaluation>(result.text, {
    criteria: { fluency: 6, lexical: 6, grammar: 6, pronunciation: 6 },
    band: 6,
    strengths: ['Transcript recorded'],
    weaknesses: ['Automatic evaluation unavailable'],
    recommendations: ['Record another answer and compare'],
  });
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

export async function askTutor(
  message: string,
  question?: Question,
): Promise<string> {
  const result = await askAI({
    kind: 'tutor',
    messages: [
      { role: 'system', content: `${systemPrompt('tutor')} Scope: exam preparation only.` },
      {
        role: 'user',
        content: question
          ? `Current question: ${question.prompt}\nCorrect answer: ${question.answer}\nStudent asks: ${message}`
          : message,
      },
    ],
  });
  return parse<{ answer: string }>(result.text, {
    answer: 'I could not generate an answer right now. Please try again.',
  }).answer;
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
