import { useEffect, useMemo, useState } from 'react';
import { BarChart3, FileQuestion, Lock, ShieldCheck, Users } from 'lucide-react';
import type { ExamId } from '../config/app.config';
import { appConfig } from '../config/app.config';
import { useAuth } from '../features/auth/AuthContext';
import { generateQuestionDraft } from '../lib/ai/evaluators';
import { getQuestion, lessons, passages, questions, speakingPrompts, tests, writingPrompts } from '../lib/content';
import { repo } from '../lib/db/repo';
import { supabase } from '../lib/supabase/client';
import type { ContentDraft, Difficulty, QuestionType, SectionId } from '../lib/types';
import { Badge, Button, Card, Input, SectionHeading, Select } from '../components/ui';

export default function Admin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(localStorage.getItem('preppath-admin') === 'true');
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [mistakeCounts, setMistakeCounts] = useState<Array<{ id: string; count: number }>>([]);
  const [topic, setTopic] = useState('vocabulary');
  const [exam, setExam] = useState<ExamId>('ielts-academic');
  const [section, setSection] = useState<SectionId>('reading');
  const [type, setType] = useState<QuestionType>('mcq');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !supabase) return;
    void supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data?.role === 'admin') setIsAdmin(true);
      });
  }, [user]);

  useEffect(() => {
    if (!isAdmin) return;
    void (async () => {
      const [draftRows, mistakes] = await Promise.all([repo.listDrafts(), repo.listMistakes(null)]);
      setDrafts(draftRows);
      const allAttempts = await repo.listAttempts(null);
      setAttemptsCount(allAttempts.filter((a) => a.status === 'completed').length);
      const counts: Record<string, number> = {};
      mistakes.forEach((m) => {
        counts[m.questionId] = (counts[m.questionId] ?? 0) + 1;
      });
      setMistakeCounts(
        Object.entries(counts)
          .map(([id, count]) => ({ id, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5),
      );
    })();
  }, [isAdmin]);

  const publishedCount = useMemo(() => questions.length, []);

  if (!isAdmin) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <Lock className="mx-auto mb-3 h-8 w-8 text-amber-500" />
        <h1 className="text-xl font-bold">Admin area is protected</h1>
        <p className="mt-2 text-sm text-muted dark:text-cream/60">
          In production, access is granted by the <code>user_roles</code> table and enforced with RLS.
          For the local demo you can enter with a visible flag.
        </p>
        <Button
          className="mt-5"
          onClick={() => {
            localStorage.setItem('preppath-admin', 'true');
            setIsAdmin(true);
          }}
        >
          Enter local demo admin
        </Button>
      </Card>
    );
  }

  async function generate() {
    setBusy(true);
    setNotice(null);
    const draft = await generateQuestionDraft({ exam, section, type, difficulty, topic });
    setDrafts((current) => [draft, ...current]);
    setBusy(false);
    setNotice('Draft created. It is not published until you approve it.');
  }

  async function changeStatus(id: string, status: ContentDraft['status']) {
    await repo.setDraftStatus(id, status);
    setDrafts((current) => current.map((d) => (d.id === id ? { ...d, status } : d)));
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        title="Admin panel"
        subtitle="Manage original content, review AI drafts and view simple analytics."
        action={<Badge tone="green"><ShieldCheck className="mr-1 h-3.5 w-3.5" /> Admin</Badge>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: FileQuestion, label: 'Published questions', value: publishedCount },
          { icon: BarChart3, label: 'Completed tests', value: attemptsCount },
          { icon: Users, label: 'Local learners', value: 1 },
          { icon: ShieldCheck, label: 'Drafts pending', value: drafts.filter((d) => d.status !== 'published').length },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <stat.icon className="mb-2 h-5 w-5 text-brand-600" />
            <p className="text-xs uppercase tracking-wide text-muted dark:text-cream/55">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">AI question generator</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium">
              Exam
              <Select value={exam} onChange={(e) => setExam(e.target.value as ExamId)}>
                {(Object.keys(appConfig.exams) as ExamId[]).map((id) => (
                  <option key={id} value={id}>{appConfig.exams[id].label}</option>
                ))}
              </Select>
            </label>
            <label className="text-xs font-medium">
              Section
              <Select value={section} onChange={(e) => setSection(e.target.value as SectionId)}>
                {['listening', 'reading', 'writing', 'speaking', 'rw', 'math'].map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </Select>
            </label>
            <label className="text-xs font-medium">
              Type
              <Select value={type} onChange={(e) => setType(e.target.value as QuestionType)}>
                {['mcq', 'tfng', 'matching-headings', 'fill', 'short-answer', 'grid-in'].map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </Select>
            </label>
            <label className="text-xs font-medium">
              Difficulty
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
                {['easy', 'medium', 'hard'].map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </Select>
            </label>
          </div>
          <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic" aria-label="Topic" />
          <Button onClick={() => void generate()} disabled={busy}>
            {busy ? 'Generating…' : 'Generate original draft'}
          </Button>
          {notice && <p className="text-sm text-brand-700 dark:text-brand-300">{notice}</p>}
          <p className="text-xs text-muted dark:text-cream/55">
            The generator is instructed never to copy official IELTS, SAT, Cambridge or College Board material.
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Content inventory</h2>
          <ul className="space-y-2 text-sm text-muted dark:text-cream/60">
            <li>• {questions.length} seed questions</li>
            <li>• {passages.length} original passages</li>
            <li>• {tests.length} tests and drills</li>
            <li>• {lessons.length} strategy lessons</li>
            <li>• {writingPrompts.length} writing prompts</li>
            <li>• {speakingPrompts.length} speaking prompts</li>
          </ul>
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
            Audio can be admin-uploaded to Supabase Storage; the app generates TTS scripts for practice.
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Review queue</h2>
        {drafts.length === 0 ? (
          <p className="text-sm text-muted dark:text-cream/55">No drafts yet. Generate one above.</p>
        ) : (
          <div className="space-y-3">
            {drafts.map((draft) => (
              <div key={draft.id} className="rounded-xl border border-line p-4 dark:border-white/15">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge tone={draft.status === 'published' ? 'green' : draft.status === 'approved' ? 'brand' : 'amber'}>
                    {draft.status}
                  </Badge>
                  <Badge tone="slate">{draft.exam}</Badge>
                  <Badge tone="slate">{draft.topic}</Badge>
                </div>
                <p className="text-sm font-medium">{draft.prompt}</p>
                <p className="mt-1 text-sm text-muted dark:text-cream/60">Answer: {draft.answer}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {draft.status === 'draft' && (
                    <Button size="sm" variant="secondary" onClick={() => void changeStatus(draft.id, 'review')}>
                      Send to review
                    </Button>
                  )}
                  {draft.status === 'review' && (
                    <Button size="sm" onClick={() => void changeStatus(draft.id, 'approved')}>Approve</Button>
                  )}
                  {draft.status === 'approved' && (
                    <Button size="sm" onClick={() => void changeStatus(draft.id, 'published')}>Publish</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Most-missed questions</h2>
        {mistakeCounts.length === 0 ? (
          <p className="text-sm text-muted dark:text-cream/55">No mistakes recorded yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {mistakeCounts.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span>{getQuestion(item.id)?.prompt.slice(0, 90) ?? item.id}</span>
                <span className="font-semibold">{item.count}×</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
