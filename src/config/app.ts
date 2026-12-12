/**
 * Fixed exam configuration. The student's name lives in the profile (database or local store).
 */
export const STUDENT = {
  attemptLabel: "May 2027 Attempt",
} as const;

/**
 * ASSUMPTION: start of May 2027 is used for the countdown.
 * Replace with the exact paper-1 date once ICAI publishes the May 2027 schedule.
 */
export const EXAM_TARGET_DATE = new Date("2027-05-01T00:00:00+05:30");
export const EXAM_LABEL = "May 2027";

export function daysUntilExam(now: Date = new Date()): number {
  const ms = EXAM_TARGET_DATE.getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}
