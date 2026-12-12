import { addDays } from "./dates";

export type Rating = "again" | "hard" | "good" | "easy";

/** Simple spaced-repetition ladder. Intervals are in days. */
export function nextInterval(current: number, rating: Rating): number {
  switch (rating) {
    case "again": return 1;
    case "hard": return Math.max(1, Math.round(current * 1.2));
    case "good": return Math.max(2, current * 2);
    case "easy": return Math.max(4, current * 3);
  }
}

export function reviewResult(current: number, rating: Rating, today: string) {
  const interval = nextInterval(current, rating);
  return { interval_days: interval, due_date: addDays(today, interval), last_reviewed_at: new Date().toISOString() };
}
