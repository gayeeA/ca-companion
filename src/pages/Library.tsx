import { useMemo, useState, type FormEvent } from "react";
import { ExternalLink, PlayCircle, Star, Trash2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChapterSelect } from "@/components/ui/ChapterSelect";
import { EmptyState, Field, inputClass, textareaClass } from "@/components/ui/Field";
import { useCollection } from "@/hooks/useCollection";
import { getChapter } from "@/data/syllabus";
import { isHttpUrl, youtubeEmbedUrl, youtubeId } from "@/lib/youtube";
import { cn } from "@/lib/utils";
import type { DataStore } from "@/lib/data/store";
import type { ResourceKind, ResourceStatus } from "@/types/entities";

const pick = (s: DataStore) => s.resources;
const KINDS: { value: ResourceKind; label: string }[] = [
  { value: "youtube", label: "YouTube video" }, { value: "website", label: "Website" },
  { value: "icai", label: "Official ICAI" }, { value: "pdf", label: "PDF / notes link" },
];
const STATUSES: { value: ResourceStatus; label: string }[] = [
  { value: "unseen", label: "Not started" }, { value: "in_progress", label: "In progress" }, { value: "completed", label: "Completed" },
];

export default function Library() {
  const { items, loading, add, patch, remove } = useCollection(pick);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ResourceKind | "auto">("auto");
  const [chapterId, setChapterId] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [fKind, setFKind] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fChapter, setFChapter] = useState("");
  const [favOnly, setFavOnly] = useState(false);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((r) =>
      (!needle || [r.title, r.description ?? "", r.tags.join(" ")].join(" ").toLowerCase().includes(needle)) &&
      (!fKind || r.kind === fKind) && (!fStatus || r.status === fStatus) && (!fChapter || r.chapter_id === fChapter) && (!favOnly || r.is_favourite));
  }, [items, q, fKind, fStatus, fChapter, favOnly]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const link = url.trim();
    if (!isHttpUrl(link)) return setError("Enter a full link starting with http:// or https://");
    if (!title.trim()) return setError("Give the resource a title.");
    setError(null);
    setSaving(true);
    const resolved: ResourceKind = kind === "auto" ? (youtubeId(link) ? "youtube" : "website") : kind;
    const created = await add({
      chapter_id: chapterId || null, kind: resolved, title: title.trim(), url: link,
      description: description.trim() || null, status: "unseen", is_favourite: false,
      tags: tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    });
    setSaving(false);
    if (created) { setUrl(""); setTitle(""); setDescription(""); setTags(""); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg">Study Library</h1>
        <p className="text-body-md text-on-surface-variant">Save links to free lectures, ICAI material and notes you have permission to use. Nothing is downloaded or copied.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="order-2 space-y-4 lg:order-1">
          <Card className="grid gap-3 sm:grid-cols-5">
            <label className="sm:col-span-2"><span className="sr-only">Search resources</span>
              <input className={cn(inputClass, "mt-0")} placeholder="Search title, notes or tags" value={q} onChange={(e) => setQ(e.target.value)} /></label>
            <select aria-label="Filter by type" className={cn(inputClass, "mt-0")} value={fKind} onChange={(e) => setFKind(e.target.value)}>
              <option value="">All types</option>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
            <select aria-label="Filter by status" className={cn(inputClass, "mt-0")} value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
              <option value="">Any status</option>{STATUSES.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
            <ChapterSelect ariaLabel="Filter by chapter" value={fChapter} onChange={setFChapter} blankLabel="All chapters" className={cn(inputClass, "mt-0")} />
            <label className="flex items-center gap-2 text-body-md sm:col-span-5"><input type="checkbox" checked={favOnly} onChange={(e) => setFavOnly(e.target.checked)} /> Favourites only</label>
          </Card>

          {loading ? <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
            : shown.length === 0 ? <EmptyState>{items.length ? "No resources match these filters." : "Your library is empty. Add your first link using the form."}</EmptyState>
            : shown.map((r) => {
              const vid = r.kind === "youtube" ? youtubeId(r.url) : null;
              return (
                <Card key={r.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap gap-1.5">
                        <Badge tone={r.kind === "icai" ? "info" : "primary"}>{KINDS.find((k) => k.value === r.kind)?.label}</Badge>
                        {r.chapter_id && <Badge>{getChapter(r.chapter_id)?.title}</Badge>}
                      </div>
                      <h2 className="text-title-md font-semibold">{r.title}</h2>
                      {r.description && <p className="mt-1 text-body-sm text-on-surface-variant">{r.description}</p>}
                      {r.tags.length > 0 && <p className="mt-1 text-label-md text-on-surface-variant">{r.tags.map((t) => `#${t}`).join("  ")}</p>}
                    </div>
                    <button type="button" aria-pressed={r.is_favourite} aria-label={r.is_favourite ? `Remove "${r.title}" from favourites` : `Add "${r.title}" to favourites`}
                      onClick={() => patch(r.id, { is_favourite: !r.is_favourite })} className="rounded p-1.5 hover:bg-surface-low">
                      <Star size={18} className={r.is_favourite ? "fill-warning text-warning" : "text-on-surface-variant"} aria-hidden />
                    </button>
                  </div>
                  {playing === r.id && vid && (
                    <div className="mt-3 aspect-video overflow-hidden rounded">
                      <iframe className="h-full w-full" src={youtubeEmbedUrl(vid)} title={r.title} loading="lazy" allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin" />
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <select aria-label={`Status of ${r.title}`} className="h-9 rounded border border-outline-variant bg-surface-lowest px-2 text-body-sm"
                      value={r.status} onChange={(e) => patch(r.id, { status: e.target.value as ResourceStatus })}>
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    {vid && <Button variant="secondary" className="h-9" onClick={() => setPlaying(playing === r.id ? null : r.id)}><PlayCircle size={16} aria-hidden />{playing === r.id ? "Hide video" : "Watch here"}</Button>}
                    <a href={r.url} target="_blank" rel="noreferrer noopener" className="inline-flex h-9 items-center gap-1.5 rounded border border-outline-variant px-3 text-body-sm font-semibold text-primary hover:bg-surface-low">
                      <ExternalLink size={14} aria-hidden /> Open source link</a>
                    <button type="button" aria-label={`Delete "${r.title}"`} className="ml-auto rounded p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error-on-container"
                      onClick={() => window.confirm(`Remove "${r.title}" from your library?`) && remove(r.id)}><Trash2 size={16} aria-hidden /></button>
                  </div>
                </Card>
              );
            })}
        </div>

        <Card className="order-1 h-fit lg:order-2">
          <CardHeader title="Save a resource" />
          <form onSubmit={submit} noValidate className="space-y-3">
            <Field label="Link"><input className={inputClass} type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" /></Field>
            <Field label="Title"><input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} /></Field>
            <Field label="Type">
              <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value as ResourceKind | "auto")}>
                <option value="auto">Detect automatically</option>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select></Field>
            <Field label="Chapter (optional)"><ChapterSelect value={chapterId} onChange={setChapterId} /></Field>
            <Field label="Description (optional)"><textarea className={textareaClass} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
            <Field label="Tags, separated by commas"><input className={inputClass} value={tags} onChange={(e) => setTags(e.target.value)} /></Field>
            {error && <p role="alert" className="text-body-sm text-error">{error}</p>}
            <Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save resource"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
