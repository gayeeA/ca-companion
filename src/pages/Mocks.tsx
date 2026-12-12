import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Field, inputClass } from "@/components/ui/Field";
import { useCollection } from "@/hooks/useCollection";
import { useData } from "@/context/DataContext";
import { CHAPTERS, PAPERS, getChapter } from "@/data/syllabus";
import { percent, round2, scoreMcq, shuffle } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";
import type { MockAnswer, MockResultWithTitle, MockTest, Question } from "@/types/entities";

const pickQ = (s: DataStore) => s.questions;
const pickA = (s: DataStore) => s.attempts;

interface Draft { selected: number | null; flagged: boolean }
interface Finished { title: string; questions: Question[]; answers: Record<string, MockAnswer>; score: number; total: number }

const clock = (sec: number) => {
  const s = Math.max(0, sec);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

export default function Mocks() {
  const { store, reportError } = useData();
  const questions = useCollection(pickQ);
  const attempts = useCollection(pickA);
  const [history, setHistory] = useState<MockResultWithTitle[]>([]);
  const [phase, setPhase] = useState<"setup" | "running" | "result">("setup");
  const [test, setTest] = useState<MockTest | null>(null);
  const [paper, setPaper] = useState("quantitative-aptitude");
  const [count, setCount] = useState("10");
  const [minutes, setMinutes] = useState("");
  const [negative, setNegative] = useState("0.25");
  const [formError, setFormError] = useState<string | null>(null);
  const [paperQs, setPaperQs] = useState<Question[]>([]);
  const [draft, setDraft] = useState<Record<string, Draft>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [finished, setFinished] = useState<Finished | null>(null);
  const startedAt = useRef<string>("");
  const submitting = useRef(false);

  const loadHistory = useCallback(() => { store.mocks.listResults().then(setHistory).catch(reportError); }, [store, reportError]);
  useEffect(loadHistory, [loadHistory]);

  const mcqByPaper = useMemo(() => {
    const m: Record<string, Question[]> = {};
    for (const q of questions.items) {
      if (q.kind !== "mcq") continue;
      const p = CHAPTERS.find((c) => c.id === q.chapter_id)?.paperId;
      if (p) (m[p] ??= []).push(q);
    }
    return m;
  }, [questions.items]);
  const available = mcqByPaper[paper]?.length ?? 0;

  async function start(e: FormEvent) {
    e.preventDefault();
    const n = Number(count), neg = Number(negative);
    const pool = mcqByPaper[paper] ?? [];
    if (!Number.isInteger(n) || n < 1 || n > pool.length) return setFormError(pool.length ? `Choose between 1 and ${pool.length} questions.` : "This paper has no MCQs in your question bank yet. Import some in Practice Zone.");
    if (!Number.isFinite(neg) || neg < 0 || neg > 1) return setFormError("Negative marking must be between 0 and 1.");
    const mins = minutes ? Number(minutes) : Math.max(1, Math.ceil(n * 1.2));
    if (!Number.isInteger(mins) || mins < 1 || mins > 300) return setFormError("Duration must be between 1 and 300 minutes.");
    setFormError(null);
    const picked = shuffle(pool).slice(0, n);
    const paperName = PAPERS.find((p) => p.id === paper)!.name;
    try {
      const t = await store.mocks.create(
        { title: `${paperName} mock (${n} Q)`, duration_min: mins, negative_marking: neg, total_marks: picked.reduce((s, q) => s + q.marks, 0) },
        picked.map((q) => q.id),
      );
      setTest(t); setPaperQs(picked); setDraft({}); setIndex(0); setRemaining(mins * 60);
      startedAt.current = new Date().toISOString(); submitting.current = false;
      setPhase("running");
    } catch (err) { reportError(err); }
  }

  const submit = useCallback(async () => {
    if (!test || submitting.current) return;
    submitting.current = true;
    const answers: Record<string, MockAnswer> = {};
    let score = 0;
    paperQs.forEach((q, i) => {
      const d = draft[q.id] ?? { selected: null, flagged: false };
      const r = scoreMcq(d.selected, q.correct_option ?? -1, q.marks, test.negative_marking);
      score += r.marks;
      answers[q.id] = { position: i + 1, selected: d.selected, flagged: d.flagged, correct: r.correct, marks: r.marks };
    });
    score = round2(score);
    try {
      await store.mocks.saveResult({ mock_test_id: test.id, score, total: test.total_marks, answers, started_at: startedAt.current });
      await Promise.all(paperQs.filter((q) => answers[q.id].selected !== null).map((q) => attempts.add({
        question_id: q.id, mock_test_id: test.id, selected_option: answers[q.id].selected, answer_text: null,
        is_correct: answers[q.id].correct, marks_awarded: answers[q.id].marks, time_taken_sec: null, attempted_at: new Date().toISOString(),
      })));
    } catch (err) { reportError(err); }
    setFinished({ title: test.title, questions: paperQs, answers, score, total: test.total_marks });
    setPhase("result");
    loadHistory();
  }, [test, paperQs, draft, store, attempts, reportError, loadHistory]);

  useEffect(() => {
    if (phase !== "running") return;
    const end = Date.now() + remaining * 1000;
    const id = setInterval(() => {
      const left = Math.round((end - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) { clearInterval(id); void submit(); }
    }, 1000);
    return () => clearInterval(id);
  }, [phase, submit]); // eslint-disable-line react-hooks/exhaustive-deps

  const setAnswer = (qid: string, patch: Partial<Draft>) =>
    setDraft((d) => ({ ...d, [qid]: { ...(d[qid] ?? { selected: null, flagged: false }), ...patch } }));

  if (phase === "running" && test) {
    const q = paperQs[index];
    const d = draft[q.id] ?? { selected: null, flagged: false };
    const answered = paperQs.filter((x) => draft[x.id]?.selected != null).length;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-headline-md">{test.title}</h1><p className="tabular text-body-sm text-on-surface-variant">{test.total_marks} marks · negative marking {test.negative_marking} of a question's marks</p></div>
          <div className="flex items-center gap-3">
            <span role="timer" aria-label="Time remaining" className={cn("tabular rounded border border-outline-variant bg-surface-lowest px-3 py-1.5 font-mono text-title-md font-semibold", remaining < 60 && "text-error")}>{clock(remaining)}</span>
            <Button onClick={() => { if (window.confirm(`Submit now? You have answered ${answered} of ${paperQs.length}.`)) void submit(); }}>Submit exam</Button>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <Card>
            <p className="tabular text-label-md text-on-surface-variant">Question {index + 1} of {paperQs.length}</p>
            <p className="mt-2 whitespace-pre-wrap text-body-lg">{q.body}</p>
            <fieldset className="mt-4 space-y-2"><legend className="sr-only">Choose one answer</legend>
              {q.options?.map((o, i) => (
                <label key={i} className={cn("flex cursor-pointer items-center gap-2 rounded border p-3 text-body-md", d.selected === i ? "border-primary-container bg-secondary-container" : "border-outline-variant hover:bg-surface-low")}>
                  <input type="radio" name={`m-${q.id}`} checked={d.selected === i} onChange={() => setAnswer(q.id, { selected: i })} /> {o}
                </label>
              ))}
            </fieldset>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>
              <Button variant="secondary" onClick={() => setAnswer(q.id, { selected: null })}>Clear response</Button>
              <Button variant="secondary" onClick={() => { setAnswer(q.id, { flagged: !d.flagged }); }}>{d.flagged ? "Remove review mark" : "Mark for review"}</Button>
              <Button disabled={index === paperQs.length - 1} onClick={() => setIndex(index + 1)}>Save &amp; next</Button>
            </div>
          </Card>
          <Card>
            <CardHeader title="Question palette" subtitle={`${answered} answered · ${paperQs.filter((x) => draft[x.id]?.flagged).length} for review`} />
            <div className="grid grid-cols-5 gap-2">
              {paperQs.map((x, i) => {
                const dd = draft[x.id];
                return (
                  <button key={x.id} type="button" onClick={() => setIndex(i)} aria-label={`Question ${i + 1}${dd?.selected != null ? ", answered" : ""}${dd?.flagged ? ", marked for review" : ""}`}
                    aria-current={i === index} className={cn("tabular h-9 rounded border text-body-sm font-semibold",
                      dd?.flagged ? "border-warning bg-warning-container text-warning-on-container" : dd?.selected != null ? "border-success bg-success-container text-success-on-container" : "border-outline-variant bg-surface-lowest",
                      i === index && "outline outline-2 outline-primary-container")}>{i + 1}</button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (phase === "result" && finished) {
    const vals = Object.values(finished.answers);
    const right = vals.filter((a) => a.correct === true).length;
    const wrong = vals.filter((a) => a.correct === false).length;
    return (
      <div className="space-y-6">
        <div><h1 className="text-headline-lg">Result: {finished.title}</h1></div>
        <Card className="grid gap-4 sm:grid-cols-4">
          <div><p className="text-label-md text-on-surface-variant">Score</p><p className="tabular font-heading text-headline-lg">{finished.score} / {finished.total}</p></div>
          <div><p className="text-label-md text-on-surface-variant">Percentage</p><p className="tabular font-heading text-headline-lg">{percent(finished.score, finished.total)}%</p></div>
          <div><p className="text-label-md text-on-surface-variant">Correct / wrong</p><p className="tabular font-heading text-headline-lg">{right} / {wrong}</p></div>
          <div><p className="text-label-md text-on-surface-variant">Unanswered</p><p className="tabular font-heading text-headline-lg">{vals.length - right - wrong}</p></div>
        </Card>
        <div className="space-y-3">
          {finished.questions.map((q, i) => {
            const a = finished.answers[q.id];
            return (
              <Card key={q.id}>
                <div className="mb-1 flex flex-wrap gap-1.5">
                  <Badge tone={a.correct === true ? "success" : a.correct === false ? "warning" : "neutral"}>{a.correct === true ? "Correct" : a.correct === false ? "Wrong" : "Unanswered"}</Badge>
                  <Badge tone="info">{getChapter(q.chapter_id)?.title}</Badge>
                  <Badge className="tabular">{a.marks > 0 ? "+" : ""}{a.marks}</Badge>
                </div>
                <p className="text-body-md"><span className="tabular font-semibold">{i + 1}.</span> {q.body}</p>
                <p className="mt-1 text-body-sm text-on-surface-variant">Your answer: {a.selected === null ? "—" : q.options?.[a.selected]} · Correct: {q.options?.[q.correct_option ?? 0]}</p>
                {q.explanation && <p className="mt-1 text-body-sm text-on-surface-variant">{q.explanation}</p>}
              </Card>
            );
          })}
        </div>
        <Button onClick={() => setPhase("setup")}>Back to mock exams</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div><h1 className="text-headline-lg">Mock Exams</h1><p className="text-body-md text-on-surface-variant">Timed practice papers built from your question bank. Mock exams use MCQs; descriptive answers are self-assessed in Practice Zone. Scores here are practice scores, not ICAI results.</p></div>
      <Card>
        <CardHeader title="Start a mock exam" />
        <form onSubmit={start} noValidate className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
          <Field label="Paper">
            <select className={inputClass} value={paper} onChange={(e) => setPaper(e.target.value)}>
              {PAPERS.map((p) => <option key={p.id} value={p.id}>Paper {p.number}: {p.name} ({mcqByPaper[p.id]?.length ?? 0} MCQs)</option>)}</select></Field>
          <Field label="Questions"><input className={inputClass} type="number" min={1} max={Math.max(1, available)} value={count} onChange={(e) => setCount(e.target.value)} /></Field>
          <Field label="Minutes (blank = auto)"><input className={inputClass} type="number" min={1} max={300} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></Field>
          <Field label="Negative marking (0 to 1)"><input className={inputClass} type="number" step={0.05} min={0} max={1} value={negative} onChange={(e) => setNegative(e.target.value)} /></Field>
          <Button type="submit" disabled={questions.loading}>Start exam</Button>
        </form>
        {formError && <p role="alert" className="mt-3 text-body-sm text-error">{formError}</p>}
      </Card>
      <Card>
        <CardHeader title="Previous attempts" />
        {history.length === 0 ? <EmptyState>No mock exams taken yet.</EmptyState> : (
          <ul className="divide-y divide-outline-variant">
            {history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 py-2.5">
                <div><p className="font-semibold">{h.title}</p><p className="tabular text-body-sm text-on-surface-variant">{new Date(h.submitted_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div>
                <p className="tabular font-semibold">{h.score} / {h.total} <span className="text-on-surface-variant">({percent(h.score, h.total)}%)</span></p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
