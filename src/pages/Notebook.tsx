import { useEffect, useMemo, useState } from 'react';
import { Brain, Plus } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { getQuestion } from '../lib/content';
import { repo } from '../lib/db/repo';
import { isDue, scheduleCard } from '../lib/srs';
import { uid } from '../lib/utils';
import type { Flashcard, Mistake } from '../lib/types';
import { Badge, Button, Card, EmptyState, Input, SectionHeading, Select } from '../components/ui';

type Tab = 'mistakes' | 'flashcards' | 'review';

export default function Notebook() {
  const { user } = useAuth();
  const userId = user?.id ?? 'local-learner';
  const [tab, setTab] = useState<Tab>('mistakes');
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [tags, setTags] = useState('');
  const [exam, setExam] = useState<'ielts-academic' | 'ielts-general' | 'sat'>('ielts-academic');
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    void Promise.all([repo.listMistakes(user ? userId : null), repo.listFlashcards(user ? userId : null)]).then(
      ([m, c]) => {
        setMistakes(m);
        setCards(c);
      },
    );
  }, [user, userId]);

  const dueCards = useMemo(() => cards.filter((card) => isDue(card)), [cards]);
  const currentCard = dueCards[0];

  async function addCard() {
    if (!front.trim() || !back.trim()) return;
    const card: Flashcard = {
      id: uid('card'),
      userId,
      exam,
      front: front.trim(),
      back: back.trim(),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      box: 1,
      dueAt: Date.now(),
    };
    await repo.saveFlashcards([card]);
    setCards((current) => [...current, card]);
    setFront('');
    setBack('');
    setTags('');
  }

  async function reviewCard(quality: 0 | 1 | 2) {
    if (!currentCard) return;
    const updated = scheduleCard(currentCard, quality);
    await repo.updateFlashcard(updated);
    setCards((current) => current.map((card) => (card.id === updated.id ? updated : card)));
    setRevealed(false);
  }

  async function cardFromMistake(mistake: Mistake) {
    const question = getQuestion(mistake.questionId);
    if (!question) return;
    const card: Flashcard = {
      id: uid('card'),
      userId,
      exam: question.exam,
      front: question.prompt,
      back: `${String(question.answer)} — ${question.explanation}`,
      tags: [question.topic, question.type],
      box: 1,
      dueAt: Date.now(),
    };
    await repo.saveFlashcards([card]);
    setCards((current) => [...current, card]);
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Mistake notebook"
        subtitle="Wrong answers become review material. Flashcards use spaced repetition."
        action={<Badge tone="slate">{dueCards.length} cards due</Badge>}
      />

      <div className="flex gap-2" role="tablist" aria-label="Notebook sections">
        {(['mistakes', 'flashcards', 'review'] as Tab[]).map((item) => (
          <Button
            key={item}
            variant={tab === item ? 'primary' : 'secondary'}
            onClick={() => {
              setTab(item);
              setRevealed(false);
            }}
          >
            {item[0].toUpperCase() + item.slice(1)}
          </Button>
        ))}
      </div>

      {tab === 'mistakes' && (
        mistakes.length === 0 ? (
          <EmptyState title="No mistakes yet" body="Finish a mock test and wrong answers will appear here." />
        ) : (
          <div className="space-y-3">
            {mistakes.map((mistake) => {
              const question = getQuestion(mistake.questionId);
              if (!question) return null;
              return (
                <Card key={mistake.id} className="p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge tone={mistake.reviewed ? 'green' : 'amber'}>
                      {mistake.reviewed ? 'Reviewed' : 'To review'}
                    </Badge>
                    <Badge tone="slate">{question.topic}</Badge>
                    <Badge tone="slate">{question.type}</Badge>
                  </div>
                  <p className="text-sm font-medium">{question.prompt}</p>
                  <p className="mt-1 text-sm text-green-700 dark:text-green-300">Answer: {String(question.answer)}</p>
                  <p className="mt-1 text-sm text-muted dark:text-cream/60">{question.explanation}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={mistake.reviewed}
                      onClick={() => {
                        void repo.markMistakeReviewed(mistake.id);
                        setMistakes((current) =>
                          current.map((m) => (m.id === mistake.id ? { ...m, reviewed: true } : m)),
                        );
                      }}
                    >
                      Mark reviewed
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void cardFromMistake(mistake)}>
                      <Plus className="h-3.5 w-3.5" /> Add flashcard
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      )}

      {tab === 'flashcards' && (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <Card className="space-y-3 p-5">
            <h2 className="font-semibold">New flashcard</h2>
            <Input value={front} onChange={(e) => setFront(e.target.value)} placeholder="Front / question" aria-label="Card front" />
            <Input value={back} onChange={(e) => setBack(e.target.value)} placeholder="Back / answer" aria-label="Card back" />
            <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma separated)" aria-label="Card tags" />
            <Select value={exam} onChange={(e) => setExam(e.target.value as typeof exam)} aria-label="Exam">
              <option value="ielts-academic">IELTS Academic</option>
              <option value="ielts-general">IELTS General</option>
              <option value="sat">SAT</option>
            </Select>
            <Button className="w-full" onClick={() => void addCard()}>Add card</Button>
          </Card>
          <div className="space-y-3">
            {cards.length === 0 ? (
              <EmptyState title="No flashcards" body="Add one here or create cards from your mistakes." />
            ) : (
              cards.map((card) => (
                <Card key={card.id} className="p-4">
                  <p className="text-sm font-medium">{card.front}</p>
                  <p className="mt-1 text-sm text-muted dark:text-cream/60">{card.back}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {card.tags.map((tag) => <Badge key={tag} tone="slate">{tag}</Badge>)}
                    <Badge tone="brand">Box {card.box}</Badge>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'review' && (
        currentCard ? (
          <Card className="mx-auto max-w-2xl p-8 text-center">
            <Brain className="mx-auto mb-3 h-8 w-8 text-brand-600" />
            <p className="text-xs uppercase tracking-wide text-muted dark:text-cream/55">Due card · Box {currentCard.box}</p>
            <h2 className="mt-3 text-xl font-semibold">{currentCard.front}</h2>
            {revealed ? (
              <p className="mt-4 rounded-xl bg-cream-deep p-4 text-left text-sm dark:bg-white/10">{currentCard.back}</p>
            ) : (
              <Button className="mt-5" onClick={() => setRevealed(true)}>Reveal answer</Button>
            )}
            {revealed && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button variant="danger" onClick={() => void reviewCard(0)}>Again</Button>
                <Button variant="secondary" onClick={() => void reviewCard(1)}>Hard</Button>
                <Button onClick={() => void reviewCard(2)}>Good</Button>
              </div>
            )}
          </Card>
        ) : (
          <EmptyState title="All caught up" body="No flashcards are due right now. Come back tomorrow." />
        )
      )}
    </div>
  );
}
