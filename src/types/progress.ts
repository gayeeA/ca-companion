export type CoachingStatus = "not_taught" | "teaching" | "completed";
export type StudyStatus = "not_started" | "learning" | "understood" | "needs_revision";
export type PracticeStatus = "not_attempted" | "in_progress" | "completed";
export type RevisionStatus = "not_due" | "due" | "completed";

/** The four stages are tracked independently, never merged into one status. */
export interface ChapterProgress {
  coaching: CoachingStatus;
  study: StudyStatus;
  practice: PracticeStatus;
  revision: RevisionStatus;
  updatedAt?: string;
}

export interface ProgressState {
  chapters: Record<string, ChapterProgress>;
  lastOpenedChapterId?: string;
}

export const DEFAULT_PROGRESS: ChapterProgress = {
  coaching: "not_taught",
  study: "not_started",
  practice: "not_attempted",
  revision: "not_due",
};
