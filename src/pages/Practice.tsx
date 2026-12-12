import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, inputClass } from "@/components/ui/Field";
import { QuestionCard, type NewAttempt } from "@/components/practice/QuestionCard";
import { ImportPanel } from "@/components/practice/ImportPanel";
import { useCollection } from "@/hooks/useCollection";
import { useData } from "@/context/DataContext";
import { CHAPTERS, PAPERS } from "@/data/syllabus";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";
import type { NewQuestion } from "@/lib/importQuestions";

const pickQ = (s: DataStore) => s.questions;
const pickA = (s: DataStore) => s.attempts;
const pickB = (s: DataStore) => s.bookmarks;
const PAGE = 10;

export function useQuestionBank() {
  const questions = useCollection(pickQ);
  const attempts = useCollection(pickA);
  const bookmarks = useCollection(pickB);
  const toggleBookmark = useCallback(async (questionId: string) => {
    const existing = bookmarks.items.find((b) => b.target_type === "question" && b.target_id === questionId);
    if (existing) await bookmarks.remove(existing.id); else await bookmarks.add({ target_type: "question", target_id: questionId });
  }, [bookmarks]);
  const isBookmarked = (id: string) => bookmarks.items.some((b) => b.target_type === "question" && b.target_id === id);
  return { questions, attempts, toggleBookmark, isBookmarked };
}

export default function Practice() {
  const { questions, attempts, toggleBookmark, isBookmarked } = useQuestionBank();
  const { reportError } = useData();
  const [paper, setPaper] = useState("");
  const [chapter, setChapter] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [kind, setKind] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const [showImport, setShowImport] = useState(false);

  const chapterOptions = CHAPTERS.filter((c) => !paper || c.paperId === paper);
  const shown = useMemo(() => questions.items.filter((q) => {
    const c = CHAPTERS.find((x) => x.id === q.chapter_id);
    return (!paper || c?.paperId === paper) && (!chapter || q.chapter_id === chapter) && (!difficulty || q.difficulty === difficulty)
      && (!kind || q.kind === kind) && (!bookmarkedOnly || isBookmarked(q.id));
  }), [questions.items, paper, chapter, difficulty, kind, bookmarkedOnly, isBookmarked]); // eslint-disable-line react-hooks/exhaustive-deps

  const record = (a: NewAttempt) => { void attempts.add(a); };

  async function importRows(rows: NewQuestion[]): Promise<number> {
    let n = 0;
    for (const r of rows) { if (await questions.add(r)) n++; }
    if (n < rows.length) reportError(new Error(`${rows.length - n} questions could not be saved.`));
    return n;
  }

  const sel = cn(inputClass, "mt-0");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">Practice Zone</h1>
          <p className="text-body-md text-on-surface-variant">Solve MCQs and descriptive questions. Sample and imported questions are for practice only; they are not official ICAI questions.</p>
        </div>
        <Button variant="secondary" onClick={() => setShowImport((v) => !v)}>{showImport ? "Hide import" : "Import questions"}</Button>
      </div>
      {showImport && <ImportPanel onImport={importRows} />}

      <div className="grid gap-3 rounded-md border border-outline-variant bg-surface-lowest p-4 sm:grid-cols-2 lg:grid-cols-5">
        <select aria-label="Paper" className={sel} value={paper} onChange={(e) => { setPaper(e.target.value); setChapter(""); setLimit(PAGE); }}>
          <option value="">All papers</option>{PAPERS.map((p) => <option key={p.id} value={p.id}>Paper {p.number}: {p.name}</option>)}</select>
        <select aria-label="Chapter" className={sel} value={chapter} onChange={(e) => { setChapter(e.target.value); setLimit(PAGE); }}>
          <option value="">All chapters</option>{chapterOptions.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
        <select aria-label="Difficulty" className={sel} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">Any difficulty</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
        <select aria-label="Question type" className={sel} value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">MCQ and descriptive</option><option value="mcq">MCQ</option><option value="descriptive">Descriptive</option></select>
        <label className="flex items-center gap-2 text-body-md"><input type="checkbox" checked={bookmarkedOnly} onChange={(e) => setBookmarkedOnly(e.target.checked)} /> Bookmarked only</label>
      </div>

      {questions.loading ? <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
        : shown.length === 0 ? <EmptyState>No questions match. Change the filters or import a question file.</EmptyState>
        : (
          <>
            <p className="tabular text-body-sm text-on-surface-variant">{shown.length} question{shown.length > 1 ? "s" : ""}</p>
            <div className="space-y-4">
              {shown.slice(0, limit).map((q) => (
                <QuestionCard key={q.id} question={q} bookmarked={isBookmarked(q.id)} onToggleBookmark={() => toggleBookmark(q.id)} onAttempt={record} />
              ))}
            </div>
            {shown.length > limit && <Button variant="secondary" onClick={() => setLimit((l) => l + PAGE)}>Show more</Button>}
          </>
        )}
    </div>
  );
}
