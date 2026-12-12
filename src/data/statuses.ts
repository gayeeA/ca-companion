import type { Tone } from "@/components/ui/Badge";
import type { ChapterProgress } from "@/types/progress";

export type Stage = "coaching" | "study" | "practice" | "revision";

interface Option { value: string; label: string; tone: Tone }

export const STAGES: { key: Stage; label: string; options: Option[] }[] = [
  { key: "coaching", label: "Coaching", options: [
    { value: "not_taught", label: "Not taught", tone: "neutral" },
    { value: "teaching", label: "Currently teaching", tone: "info" },
    { value: "completed", label: "Completed", tone: "success" } ] },
  { key: "study", label: "Self-study", options: [
    { value: "not_started", label: "Not started", tone: "neutral" },
    { value: "learning", label: "Learning", tone: "info" },
    { value: "understood", label: "Understood", tone: "success" },
    { value: "needs_revision", label: "Needs revision", tone: "warning" } ] },
  { key: "practice", label: "Practice", options: [
    { value: "not_attempted", label: "Not attempted", tone: "neutral" },
    { value: "in_progress", label: "In progress", tone: "info" },
    { value: "completed", label: "Completed", tone: "success" } ] },
  { key: "revision", label: "Revision", options: [
    { value: "not_due", label: "Not due", tone: "neutral" },
    { value: "due", label: "Due", tone: "warning" },
    { value: "completed", label: "Completed", tone: "success" } ] },
];

export function optionFor(stage: Stage, p: ChapterProgress): Option {
  const def = STAGES.find((s) => s.key === stage)!;
  return def.options.find((o) => o.value === p[stage]) ?? def.options[0];
}
