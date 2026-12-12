export type TaskKind = "coaching" | "self_study" | "practice" | "revision";

export const TASK_KINDS: { value: TaskKind; label: string }[] = [
  { value: "coaching", label: "Coaching" },
  { value: "self_study", label: "Self-study" },
  { value: "practice", label: "Practice" },
  { value: "revision", label: "Revision" },
];

export interface Task {
  id: string;
  title: string;
  kind: TaskKind;
  chapterId: string | null;
  /** Local calendar date, YYYY-MM-DD. */
  taskDate: string;
  /** HH:MM, 24 hour. */
  startTime: string | null;
  durationMin: number;
  done: boolean;
}
export type NewTask = Omit<Task, "id" | "done">;

export interface Profile {
  fullName: string;
  languagePref: "en" | "en_te";
}
