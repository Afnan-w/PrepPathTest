import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { appConfig } from '../../config/app.config';
import { askTutor } from '../../lib/ai/evaluators';
import { repo } from '../../lib/db/repo';
import type { LocalChatMessage } from '../../lib/db/local';
import type { Question } from '../../lib/types';
import { Button, Card, Input } from '../ui';

export function TutorChat({ question }: { question?: Question }) {
  const [messages, setMessages] = useState<LocalChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void repo.listChatMessages().then(setMessages);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(null);
    setInput('');
    const userMessage = await repo.addChatMessage({ role: 'user', content: text, questionId: question?.id });
    setMessages((current) => [...current, userMessage]);
    try {
      const answer = await askTutor(text, question);
      const assistant = await repo.addChatMessage({ role: 'assistant', content: answer, questionId: question?.id });
      setMessages((current) => [...current, assistant]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach the tutor.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex h-[32rem] flex-col p-4">
      <p className="mb-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
        {appConfig.aiNotice} Tutor answers are scoped to exam preparation only.
      </p>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-muted dark:text-cream/55">
            Ask about a question type, a strategy, or the current question.
          </p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
              message.role === 'user'
                ? 'ml-auto bg-brand-700 text-white'
                : 'bg-cream-deep text-ink dark:text-cream dark:bg-white/10 dark:text-cream'
            }`}
          >
            {message.content}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask the tutor…"
          aria-label="Tutor question"
        />
        <Button type="submit" disabled={busy || !input.trim()} aria-label="Send question">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </Card>
  );
}
