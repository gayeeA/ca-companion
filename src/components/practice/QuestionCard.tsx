import { useRef, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { textareaClass } from "@/components/ui/Field";
import { getChapter } from "@/data/syllabus";
import { cn } from "@/lib/utils";
import type { NewRow } from "@/lib/data/repo";
import type { Question, QuestionAttempt } from "@/types/entities";

export type NewAttempt = NewRow<QuestionAttempt>;

interface Props {
  question: Question;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onAttempt: (a: NewAttempt) => void;
  /** Shown inside the notebook so retries are labelled. */
  retry?: boolean;
}

const SOURCE_LABEL: Record<Question["source"], string> = { sample: "Sample question", imported: "Imported", ai_generated: "AI-generated" };

export function QuestionCard({ question: q, bookmarked, onToggleBookmark, onAttempt, retry }: Props) {
  const started = useRef(Date.now());
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [selfMarks, setSelfMarks] = useState("");
  const [selfError, setSelfError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const elapsed = () => Math.round((Date.now() - started.current) / 1000);

  function check() {
    if (selected === null || q.correct_option === null) return;
    const ok = selected === q.correct_option;
    setChecked(true);
    onAttempt({ question_id: q.id, mock_test_id: null, selected_option: selected, answer_text: null, is_correct: ok, marks_awarded: ok ? q.marks : 0, time_taken_sec: elapsed(), attempted_at: new Date().toISOString() });
  }
  function saveSelf() {
    const m = Number(selfMarks);
    if (selfMarks.trim() === "" || !Number.isFinite(m) || m < 0 || m > q.marks) return setSelfError(`Enter marks between 0 and ${q.marks}.`);
    setSelfError(null);
    setSaved(true);
    onAttempt({ question_id: q.id, mock_test_id: null, selected_option: null, answer_text: text.trim() || null, is_correct: m >= q.marks / 2, marks_awarded: m, time_taken_sec: elapsed(), attempted_at: new Date().toISOString() });
  }

  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="info">{getChapter(q.chapter_id)?.title}</Badge>
          <Badge tone={q.difficulty === "hard" ? "warning" : q.difficulty === "easy" ? "success" : "neutral"}>{q.difficulty}</Badge>
          <Badge tone="primary">{q.kind === "mcq" ? "MCQ" : "Descriptive"} · <span className="tabular">{q.marks}</span>&nbsp;{q.marks === 1 ? "mark" : "marks"}</Badge>
          <Badge>{SOURCE_LABEL[q.source]}</Badge>
          {retry && <Badge tone="warning">Retry</Badge>}
        </div>
        <button type="button" onClick={onToggleBookmark} aria-pressed={bookmarked} aria-label={bookmarked ? "Remove bookmark" : "Bookmark question"} className="rounded p-1.5 hover:bg-surface-low">
          {bookmarked ? <BookmarkCheck size={18} className="text-primary" aria-hidden /> : <Bookmark size={18} className="text-on-surface-variant" aria-hidden />}
        </button>
      </div>
      <p className="whitespace-pre-wrap text-body-lg">{q.body}</p>

      {q.kind === "mcq" && q.options ? (
        <>
          <fieldset className="mt-4 grid gap-2 sm:grid-cols-2" disabled={checked}>
            <legend className="sr-only">Choose one answer</legend>
            {q.options.map((o, i) => {
              const right = checked && i === q.correct_option;
              const wrong = checked && i === selected && i !== q.correct_option;
              return (
                <label key={i} className={cn("flex cursor-pointer items-center gap-2 rounded border p-3 text-body-md",
                  right ? "border-success bg-success-container" : wrong ? "border-error bg-error-container" : "border-outline-variant hover:bg-surface-low")}>
                  <input type="radio" name={`q-${q.id}`} checked={selected === i} onChange={() => setSelected(i)} />
                  <span>{o}</span>
                </label>
              );
            })}
          </fieldset>
          {!checked && <Button className="mt-4" disabled={selected === null} onClick={check}>Check answer</Button>}
          {checked && (
            <div role="status" className="mt-4 rounded bg-surface-low p-3 text-body-md">
              <p className={cn("font-semibold", selected === q.correct_option ? "text-success" : "text-error")}>
                {selected === q.correct_option ? "Correct." : `Not quite. The correct answer is ${String.fromCharCode(65 + (q.correct_option ?? 0))}.`}
              </p>
              {q.explanation && <p className="mt-1 text-on-surface-variant">{q.explanation}</p>}
            </div>
          )}
        </>
      ) : (
        <div className="mt-4 space-y-3">
          <label className="block text-label-md text-on-surface-variant">Your answer
            <textarea className={cn(textareaClass, "min-h-[120px]")} value={text} onChange={(e) => setText(e.target.value)} disabled={saved} />
          </label>
          {!revealed ? <Button variant="secondary" onClick={() => setRevealed(true)}>Show key points</Button> : (
            <div className="space-y-3">
              <div className="rounded bg-surface-low p-3 text-body-md">
                <p className="text-label-md font-semibold text-on-surface-variant">Key points (study aid, not an official answer key)</p>
                <p className="mt-1">{q.explanation ?? "No key points were added for this question."}</p>
              </div>
              {!saved ? (
                <div className="flex flex-wrap items-end gap-2">
                  <label className="text-label-md text-on-surface-variant">Marks you give yourself (out of {q.marks})
                    <input className="mt-1 block h-10 w-32 rounded border border-outline-variant bg-surface-lowest px-3 text-body-md" type="number" min={0} max={q.marks} step={0.5} value={selfMarks} onChange={(e) => setSelfMarks(e.target.value)} />
                  </label>
                  <Button onClick={saveSelf}>Save self-assessment</Button>
                </div>
              ) : <p role="status" className="text-body-md font-semibold text-success">Saved. You scored yourself {selfMarks} / {q.marks}.</p>}
              {selfError && <p role="alert" className="text-body-sm text-error">{selfError}</p>}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
