import type { Chapter } from "@/types/syllabus";
import { DEFAULT_PROGRESS, type ChapterProgress } from "@/types/progress";

type Lookup = (id: string) => ChapterProgress;

/**
 * Mastery = (chapters with self-study "Understood" + chapters with practice "Completed")
 * divided by twice the chapter count. Coaching and revision are shown separately.
 */
export function masteryPercent(chapters: Chapter[], get: Lookup): number {
  if (chapters.length === 0) return 0;
  let points = 0;
  for (const c of chapters) {
    const p = get(c.id);
    if (p.study === "understood") points++;
    if (p.practice === "completed") points++;
  }
  return Math.round((points / (chapters.length * 2)) * 100);
}

export const countWhere = (chapters: Chapter[], get: Lookup, test: (p: ChapterProgress) => boolean) =>
  chapters.filter((c) => test(get(c.id) ?? DEFAULT_PROGRESS)).length;
