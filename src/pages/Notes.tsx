import { useEffect, useMemo, useState } from "react";
import { Pin, Plus, Search, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ChapterSelect } from "@/components/ui/ChapterSelect";
import { EmptyState, Field, inputClass, textareaClass } from "@/components/ui/Field";
import { useCollection } from "@/hooks/useCollection";
import { getChapter } from "@/data/syllabus";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";

const pick = (s: DataStore) => s.notes;

export default function Notes() {
  const { items, loading, add, patch, remove } = useCollection(pick);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);

  const selected = items.find((n) => n.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    setTitle(selected.title); setBody(selected.body); setChapterId(selected.chapter_id ?? ""); setPinned(selected.pinned);
    setStatus(null); setTitleError(null);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated_at.localeCompare(a.updated_at));
  }, [items, query]);

  async function create() {
    const n = await add({ chapter_id: null, title: "Untitled note", body: "", pinned: false });
    if (n) setSelectedId(n.id);
  }
  async function save() {
    if (!selected) return;
    if (!title.trim()) return setTitleError("Give the note a title.");
    setTitleError(null);
    const ok = await patch(selected.id, { title: title.trim(), body, chapter_id: chapterId || null, pinned });
    if (ok) setStatus("Saved.");
  }
  async function del() {
    if (!selected || !window.confirm(`Delete "${selected.title}"? This can't be undone.`)) return;
    if (await remove(selected.id)) setSelectedId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div><h1 className="text-headline-lg">My Notes</h1><p className="text-body-md text-on-surface-variant">Your own notes, linked to chapters.</p></div>
        <Button onClick={create}><Plus size={16} aria-hidden /> New note</Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          <label className="relative block">
            <span className="sr-only">Search notes</span>
            <Search size={16} className="absolute left-3 top-3 text-on-surface-variant" aria-hidden />
            <input className={cn(inputClass, "mt-0 pl-9")} placeholder="Search notes" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {loading ? <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
            : shown.length === 0 ? <EmptyState>{items.length ? "No notes match your search." : "No notes yet. Create your first note."}</EmptyState>
            : (
              <ul className="space-y-2">
                {shown.map((n) => (
                  <li key={n.id}>
                    <button type="button" onClick={() => setSelectedId(n.id)} aria-current={n.id === selectedId}
                      className={cn("w-full rounded-md border p-3 text-left transition-colors duration-120",
                        n.id === selectedId ? "border-primary-container bg-secondary-container" : "border-outline-variant bg-surface-lowest hover:bg-surface-low")}>
                      <span className="flex items-center gap-1.5 text-body-md font-semibold">{n.pinned && <Pin size={14} aria-label="Pinned" />}{n.title}</span>
                      <span className="block text-label-md text-on-surface-variant">{n.chapter_id ? getChapter(n.chapter_id)?.title : "No chapter"}</span>
                      <span className="mt-1 line-clamp-2 block text-body-sm text-on-surface-variant">{n.body || "Empty note"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
        </div>
        {selected ? (
          <Card className="space-y-4">
            <Field label="Title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></Field>
            {titleError && <p role="alert" className="text-body-sm text-error">{titleError}</p>}
            <Field label="Chapter"><ChapterSelect value={chapterId} onChange={setChapterId} /></Field>
            <Field label="Note"><textarea className={cn(textareaClass, "min-h-[260px]")} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
            <label className="flex items-center gap-2 text-body-md"><input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> Pin to top</label>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={save}>Save note</Button>
              <Button variant="secondary" onClick={del}><Trash2 size={16} aria-hidden /> Delete</Button>
              {status && <span role="status" className="text-body-sm text-success">{status}</span>}
            </div>
          </Card>
        ) : <EmptyState>Select a note to edit it, or create a new one.</EmptyState>}
      </div>
    </div>
  );
}
