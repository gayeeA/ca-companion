import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChapterSelect } from "@/components/ui/ChapterSelect";
import { EmptyState, Field, textareaClass } from "@/components/ui/Field";
import { useCollection } from "@/hooks/useCollection";
import { useProgress } from "@/context/ProgressContext";
import { CHAPTERS, getChapter } from "@/data/syllabus";
import { toISODate } from "@/lib/dates";
import { reviewResult, type Rating } from "@/lib/spaced";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";

const pickCards = (s: DataStore) => s.cards;
const pickSchedule = (s: DataStore) => s.schedule;
const TABS = ["Review", "Cards", "Chapters"] as const;
const RATINGS: { value: Rating; label: string }[] = [
  { value: "again", label: "Again" }, { value: "hard", label: "Hard" }, { value: "good", label: "Good" }, { value: "easy", label: "Easy" },
];

export default function Revision() {
  const cards = useCollection(pickCards);
  const schedule = useCollection(pickSchedule);
  const { get, update } = useProgress();
  const today = toISODate(new Date());
  const [tab, setTab] = useState<(typeof TABS)[number]>("Review");
  const [revealed, setRevealed] = useState(false);

  const due = useMemo(() => {
    const byId = new Map(cards.items.map((c) => [c.id, c]));
    return schedule.items
      .filter((s) => s.due_date <= today && byId.has(s.card_id))
      .map((s) => ({ s, card: byId.get(s.card_id)! }));
  }, [cards.items, schedule.items, today]);
  const current = due[0];

  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function rate(r: Rating) {
    if (!current) return;
    const res = await schedule.patch(current.s.id, reviewResult(current.s.interval_days, r, today));
    if (res) setRevealed(false);
  }
  async function addCard(e: FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return setError("Fill in both sides of the card.");
    setError(null);
    const card = await cards.add({ chapter_id: chapterId || null, front: front.trim(), back: back.trim() });
    if (card) {
      await schedule.add({ card_id: card.id, due_date: today, interval_days: 1, last_reviewed_at: null, status: "due" });
      setFront(""); setBack("");
    }
  }
  async function deleteCard(id: string) {
    if (!window.confirm("Delete this flashcard?")) return;
    const row = schedule.items.find((s) => s.card_id === id);
    if (row) await schedule.remove(row.id);
    await cards.remove(id);
  }

  const dueChapters = CHAPTERS.filter((c) => get(c.id).revision === "due" || get(c.id).study === "needs_revision");

  return (
    <div className="space-y-6">
      <div><h1 className="text-headline-lg">Revision Centre</h1><p className="text-body-md text-on-surface-variant">Flashcards come back on a schedule that stretches as you remember them.</p></div>
      <div role="tablist" aria-label="Revision sections" className="flex gap-1 border-b border-outline-variant">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cn("border-b-2 px-4 py-2 text-body-md font-semibold", tab === t ? "border-primary-container text-primary" : "border-transparent text-on-surface-variant")}>
            {t}{t === "Review" && due.length > 0 ? ` (${due.length})` : ""}
          </button>
        ))}
      </div>

      {tab === "Review" && (
        current ? (
          <Card className="mx-auto max-w-2xl text-center">
            <p className="tabular text-label-md text-on-surface-variant">{due.length} card{due.length > 1 ? "s" : ""} due{current.card.chapter_id ? ` · ${getChapter(current.card.chapter_id)?.title}` : ""}</p>
            <p className="my-8 whitespace-pre-wrap font-heading text-headline-md">{current.card.front}</p>
            {revealed ? (
              <>
                <p className="mb-6 whitespace-pre-wrap rounded bg-surface-low p-4 text-body-lg">{current.card.back}</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {RATINGS.map((r) => <Button key={r.value} variant={r.value === "good" ? "primary" : "secondary"} onClick={() => rate(r.value)}>{r.label}</Button>)}
                </div>
              </>
            ) : <Button onClick={() => setRevealed(true)}>Show answer</Button>}
          </Card>
        ) : (
          <EmptyState>{cards.items.length ? "All caught up. No cards are due today." : "You have no flashcards yet. Add some in the Cards tab."}</EmptyState>
        )
      )}

      {tab === "Cards" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="order-2 space-y-2 lg:order-1">
            {cards.items.length === 0 ? <EmptyState>No flashcards yet.</EmptyState> : cards.items.map((c) => {
              const s = schedule.items.find((x) => x.card_id === c.id);
              return (
                <Card key={c.id} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{c.front}</p>
                    <p className="mt-0.5 text-body-sm text-on-surface-variant">{c.back}</p>
                    <p className="tabular mt-1 text-label-md text-on-surface-variant">{s ? `Next review ${s.due_date}` : "Not scheduled"}{c.chapter_id ? ` · ${getChapter(c.chapter_id)?.title}` : ""}</p>
                  </div>
                  <button type="button" aria-label={`Delete card "${c.front}"`} onClick={() => deleteCard(c.id)} className="rounded p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error-on-container"><Trash2 size={16} aria-hidden /></button>
                </Card>
              );
            })}
          </div>
          <Card className="order-1 h-fit lg:order-2">
            <CardHeader title="New flashcard" />
            <form onSubmit={addCard} noValidate className="space-y-3">
              <Field label="Front (question or term)"><textarea className={textareaClass} rows={2} value={front} onChange={(e) => setFront(e.target.value)} /></Field>
              <Field label="Back (answer)"><textarea className={textareaClass} rows={3} value={back} onChange={(e) => setBack(e.target.value)} /></Field>
              <Field label="Chapter (optional)"><ChapterSelect value={chapterId} onChange={setChapterId} /></Field>
              {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
              <Button type="submit" className="w-full">Add card</Button>
            </form>
          </Card>
        </div>
      )}

      {tab === "Chapters" && (
        <Card>
          <CardHeader title="Chapters to revise" subtitle="Marked 'Due' or self-study 'Needs revision'" />
          {dueChapters.length === 0 ? <EmptyState>No chapters flagged. Set a chapter's revision to "Due" in its workspace.</EmptyState> : (
            <ul className="divide-y divide-outline-variant">
              {dueChapters.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <Link className="font-semibold hover:underline" to={`/subjects/${c.paperId}/${c.id}`}>{c.title}</Link>
                    <div className="mt-1 flex gap-1.5">
                      {get(c.id).revision === "due" && <Badge tone="warning">Revision due</Badge>}
                      {get(c.id).study === "needs_revision" && <Badge tone="warning">Needs revision</Badge>}
                    </div>
                  </div>
                  <Button variant="secondary" onClick={() => update(c.id, { revision: "completed", ...(get(c.id).study === "needs_revision" ? { study: "understood" as const } : {}) })}>Mark revised</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
