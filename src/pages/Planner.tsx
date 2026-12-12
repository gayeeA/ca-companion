import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { kindLabel, kindTone } from "@/components/dashboard/TodayTargets";
import { CHAPTERS, PAPERS } from "@/data/syllabus";
import { useTasks } from "@/hooks/useTasks";
import { useData } from "@/context/DataContext";
import { addDays, formatLong, parseISODate, toISODate, weekStart } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { TASK_KINDS, type TaskKind } from "@/types/planner";

const input = "mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md";

export default function Planner() {
  const today = toISODate(new Date());
  const [date, setDate] = useState(today);
  const from = weekStart(date);
  const to = addDays(from, 6);
  const { tasks, loading, add, toggle, remove } = useTasks(from, to);
  const { reportError } = useData();

  const dayTasks = tasks.filter((t) => t.taskDate === date);
  const doneMin = dayTasks.filter((t) => t.done).reduce((m, t) => m + t.durationMin, 0);
  const plannedMin = dayTasks.reduce((m, t) => m + t.durationMin, 0);

  // form state
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<TaskKind>("self_study");
  const [chapterId, setChapterId] = useState("");
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState("45");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const mins = Number(duration);
    if (!title.trim()) return setFormError("Give the task a title.");
    if (!Number.isInteger(mins) || mins < 5 || mins > 480) return setFormError("Duration must be between 5 and 480 minutes.");
    setFormError(null);
    setSaving(true);
    try {
      await add({ title: title.trim(), kind, chapterId: chapterId || null, taskDate: date, startTime: start || null, durationMin: mins });
      setTitle(""); setStart("");
    } catch (err) {
      reportError(err);
    } finally {
      setSaving(false);
    }
  }

  const chapterTitle = (id: string | null) => CHAPTERS.find((c) => c.id === id)?.title;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-headline-lg">Study Planner</h1>
          <p className="text-body-md text-on-surface-variant">{formatLong(date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" aria-label="Previous week" onClick={() => setDate(addDays(date, -7))}><ChevronLeft size={16} aria-hidden /></Button>
          <Button variant="secondary" onClick={() => setDate(today)} disabled={date === today}>Today</Button>
          <Button variant="secondary" aria-label="Next week" onClick={() => setDate(addDays(date, 7))}><ChevronRight size={16} aria-hidden /></Button>
        </div>
      </div>

      <div role="tablist" aria-label="Days of the week" className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => addDays(from, i)).map((d) => {
          const n = tasks.filter((t) => t.taskDate === d).length;
          const sel = d === date;
          return (
            <button key={d} role="tab" aria-selected={sel} onClick={() => setDate(d)}
              className={cn("rounded border p-2 text-center transition-colors duration-120",
                sel ? "border-primary-container bg-secondary-container" : "border-outline-variant bg-surface-lowest hover:bg-surface-low")}>
              <span className="block text-label-sm text-on-surface-variant">{parseISODate(d).toLocaleDateString("en-IN", { weekday: "short" })}</span>
              <span className="tabular block text-title-md font-semibold">{parseISODate(d).getDate()}</span>
              <span className="tabular block text-label-sm text-on-surface-variant">{n ? `${n} task${n > 1 ? "s" : ""}` : "–"}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Tasks for the day"
              subtitle={`${dayTasks.filter((t) => t.done).length} of ${dayTasks.length} done · ${doneMin} of ${plannedMin} min`} />
            {loading ? (
              <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
            ) : dayTasks.length === 0 ? (
              <p className="rounded bg-surface-low p-6 text-center text-body-md text-on-surface-variant">
                Nothing planned for this day. Add a coaching class or a self-study session using the form.
              </p>
            ) : (
              <ul className="space-y-2">
                {dayTasks.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 rounded border border-outline-variant p-3">
                    <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} aria-label={`Mark "${t.title}" as done`} className="h-4 w-4 accent-[var(--primary-container)]" />
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-body-md font-semibold", t.done && "text-on-surface-variant line-through")}>{t.title}</p>
                      <p className="tabular text-body-sm text-on-surface-variant">
                        {t.startTime ? `${t.startTime} · ` : ""}{t.durationMin} min{t.chapterId ? ` · ${chapterTitle(t.chapterId)}` : ""}
                      </p>
                    </div>
                    <Badge tone={kindTone(t.kind)}>{kindLabel(t.kind)}</Badge>
                    <button type="button" onClick={() => remove(t.id)} aria-label={`Delete "${t.title}"`} className="rounded p-1.5 text-on-surface-variant hover:bg-error-container hover:text-error-on-container">
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card>
          <CardHeader title="Add a task" subtitle={`For ${parseISODate(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`} />
          <form onSubmit={submit} noValidate className="space-y-3">
            <label className="block text-label-md text-on-surface-variant">Title
              <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="e.g. Revise bank reconciliation" />
            </label>
            <label className="block text-label-md text-on-surface-variant">Type
              <select className={input} value={kind} onChange={(e) => setKind(e.target.value as TaskKind)}>
                {TASK_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
            </label>
            <label className="block text-label-md text-on-surface-variant">Chapter (optional)
              <select className={input} value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
                <option value="">No chapter</option>
                {PAPERS.map((p) => (
                  <optgroup key={p.id} label={`Paper ${p.number}: ${p.name}`}>
                    {CHAPTERS.filter((c) => c.paperId === p.id).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-label-md text-on-surface-variant">Start time
                <input className={input} type="time" value={start} onChange={(e) => setStart(e.target.value)} />
              </label>
              <label className="block text-label-md text-on-surface-variant">Minutes
                <input className={input} type="number" min={5} max={480} step={5} value={duration} onChange={(e) => setDuration(e.target.value)} />
              </label>
            </div>
            {formError && <p role="alert" className="text-body-sm text-error">{formError}</p>}
            <Button type="submit" className="w-full" disabled={saving}>{saving ? "Adding…" : "Add task"}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
