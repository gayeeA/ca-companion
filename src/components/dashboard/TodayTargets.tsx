import { Check } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, type Tone } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { TASK_KINDS, type Task, type TaskKind } from "@/types/planner";

const TONE: Record<TaskKind, Tone> = { coaching: "info", self_study: "primary", practice: "warning", revision: "success" };
export const kindLabel = (k: TaskKind) => TASK_KINDS.find((x) => x.value === k)!.label;
export const kindTone = (k: TaskKind) => TONE[k];

interface Props { tasks: Task[]; loading: boolean; onToggle: (id: string) => void }

export function TodayTargets({ tasks, loading, onToggle }: Props) {
  const done = tasks.filter((t) => t.done).length;
  return (
    <Card>
      <CardHeader
        title="Today's study targets"
        subtitle="From your Study Planner"
        action={<span className="tabular text-body-sm font-semibold text-on-surface-variant">{done} / {tasks.length} done</span>}
      />
      {loading ? (
        <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>
      ) : tasks.length === 0 ? (
        <div className="rounded bg-surface-low p-5 text-center">
          <p className="text-body-md text-on-surface-variant">Nothing planned for today.</p>
          <LinkButton to="/planner" className="mt-3">Plan today</LinkButton>
        </div>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t.id}>
              <label className="flex cursor-pointer items-center gap-3 rounded border border-outline-variant p-3 hover:bg-surface-low">
                <input type="checkbox" className="peer sr-only" checked={t.done} onChange={() => onToggle(t.id)} />
                <span aria-hidden className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                  "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-primary-container",
                  t.done ? "border-success bg-success text-primary-on" : "border-outline")}>
                  {t.done && <Check size={12} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-body-md font-semibold", t.done && "text-on-surface-variant line-through")}>{t.title}</span>
                  <span className="tabular block text-body-sm text-on-surface-variant">{t.startTime ? `${t.startTime} · ` : ""}{t.durationMin} min</span>
                </span>
                <Badge tone={TONE[t.kind]}>{kindLabel(t.kind)}</Badge>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
