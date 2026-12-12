import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, inputClass } from "@/components/ui/Field";
import { QuestionCard, type NewAttempt } from "@/components/practice/QuestionCard";
import { useQuestionBank } from "@/pages/Practice";
import { CHAPTERS, PAPERS, getChapter } from "@/data/syllabus";
import type { Question, QuestionAttempt } from "@/types/entities";

interface Mistake { question: Question; last: QuestionAttempt; wrongCount: number }

export default function Mistakes() {
  const { questions, attempts, toggleBookmark, isBookmarked } = useQuestionBank();
  const [paper, setPaper] = useState("");
  const [retrying, setRetrying] = useState<string | null>(null);

  const mistakes = useMemo<Mistake[]>(() => {
    const byQ = new Map<string, QuestionAttempt[]>();
    for (const a of attempts.items) byQ.set(a.question_id, [...(byQ.get(a.question_id) ?? []), a]);
    const out: Mistake[] = [];
    for (const q of questions.items) {
      const list = (byQ.get(q.id) ?? []).sort((a, b) => b.attempted_at.localeCompare(a.attempted_at));
      if (list[0] && list[0].is_correct === false) out.push({ question: q, last: list[0], wrongCount: list.filter((a) => a.is_correct === false).length });
    }
    return out.sort((a, b) => b.last.attempted_at.localeCompare(a.last.attempted_at));
  }, [questions.items, attempts.items]);

  const filtered = mistakes.filter((m) => !paper || CHAPTERS.find((c) => c.id === m.question.chapter_id)?.paperId === paper);
  // Keep a question on screen while it is being retried, even after a correct answer removes it from the notebook.
  const retryingQ = retrying && !filtered.some((m) => m.question.id === retrying) ? questions.items.find((q) => q.id === retrying) : undefined;
  const record = (a: NewAttempt) => { void attempts.add(a); };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-headline-lg">Mistake Notebook</h1><p className="text-body-md text-on-surface-variant">Questions whose latest attempt was wrong. Answer one correctly and it leaves the notebook.</p></div>
        <select aria-label="Filter by paper" className={`${inputClass} mt-0 sm:w-64`} value={paper} onChange={(e) => setPaper(e.target.value)}>
          <option value="">All papers</option>{PAPERS.map((p) => <option key={p.id} value={p.id}>Paper {p.number}: {p.name}</option>)}</select>
      </div>
      {attempts.loading || questions.loading ? <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
        : filtered.length === 0 && !retryingQ ? <EmptyState>{mistakes.length ? "No mistakes in this paper." : "No mistakes recorded. Wrong answers from Practice Zone and mock exams will show up here."}</EmptyState>
        : (
          <div className="space-y-4">
            {retryingQ && (
              <div key={`done-${retryingQ.id}`} className="space-y-2">
                <QuestionCard question={retryingQ} retry bookmarked={isBookmarked(retryingQ.id)} onToggleBookmark={() => toggleBookmark(retryingQ.id)} onAttempt={record} />
                <Button variant="secondary" onClick={() => setRetrying(null)}>Done</Button>
              </div>
            )}
            {filtered.map(({ question: q, last, wrongCount }) =>
              retrying === q.id ? (
                <div key={`retry-${q.id}`} className="space-y-2">
                  <QuestionCard question={q} retry bookmarked={isBookmarked(q.id)} onToggleBookmark={() => toggleBookmark(q.id)} onAttempt={record} />
                  <Button variant="secondary" onClick={() => setRetrying(null)}>Done</Button>
                </div>
              ) : (
                <Card key={q.id}>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    <Badge tone="info">{getChapter(q.chapter_id)?.title}</Badge>
                    <Badge tone="warning"><span className="tabular">{wrongCount}</span>&nbsp;wrong attempt{wrongCount > 1 ? "s" : ""}</Badge>
                  </div>
                  <p className="text-body-lg">{q.body}</p>
                  {q.kind === "mcq" && q.options ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <p className="rounded bg-error-container p-3 text-body-sm text-error-on-container"><span className="font-semibold">Your answer: </span>{last.selected_option === null ? "—" : q.options[last.selected_option]}</p>
                      <p className="rounded bg-success-container p-3 text-body-sm text-success-on-container"><span className="font-semibold">Correct answer: </span>{q.options[q.correct_option ?? 0]}</p>
                    </div>
                  ) : (
                    <p className="mt-3 rounded bg-warning-container p-3 text-body-sm text-warning-on-container">Self-assessed <span className="tabular">{last.marks_awarded ?? 0} / {q.marks}</span></p>
                  )}
                  {q.explanation && <p className="mt-3 text-body-sm text-on-surface-variant">{q.explanation}</p>}
                  <Button className="mt-3" variant="secondary" onClick={() => setRetrying(q.id)}>Retry question</Button>
                </Card>
              ),
            )}
          </div>
        )}
    </div>
  );
}
