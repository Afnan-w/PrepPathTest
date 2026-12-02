import { useState } from 'react';
import { questions } from '../lib/content';
import { TutorChat } from '../components/tutor/TutorChat';
import { Card, SectionHeading, Select } from '../components/ui';

export default function Tutor() {
  const [questionId, setQuestionId] = useState('');
  const question = questions.find((q) => q.id === questionId);

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Ask the Tutor"
        subtitle="Exam-prep explanations with the current question as context."
      />
      <Card className="p-4">
        <label className="block text-sm font-medium" htmlFor="context-question">
          Current question (optional context)
          <Select id="context-question" value={questionId} onChange={(event) => setQuestionId(event.target.value)}>
            <option value="">No question selected</option>
            {questions.slice(0, 24).map((item) => (
              <option key={item.id} value={item.id}>
                {item.id.toUpperCase()} · {item.prompt.slice(0, 70)}…
              </option>
            ))}
          </Select>
        </label>
        {question && (
          <p className="mt-3 rounded-lg bg-cream p-3 text-sm dark:bg-white/10">
            {question.prompt} <span className="text-muted dark:text-cream/55">(Answer: {String(question.answer)})</span>
          </p>
        )}
      </Card>
      <TutorChat question={question} />
    </div>
  );
}
