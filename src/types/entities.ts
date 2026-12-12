/** Row shapes for personal/shared tables. Field names match the database columns. */
export type ResourceKind = "youtube" | "website" | "icai" | "pdf";
export type ResourceStatus = "unseen" | "in_progress" | "completed";

export interface Note {
  id: string; chapter_id: string | null; title: string; body: string; pinned: boolean;
  created_at: string; updated_at: string;
}
export interface Resource {
  id: string; chapter_id: string | null; kind: ResourceKind; title: string; url: string;
  description: string | null; tags: string[]; status: ResourceStatus; is_favourite: boolean; created_at: string;
}
export interface RevisionCard { id: string; chapter_id: string | null; front: string; back: string; created_at: string }
export interface RevisionSchedule {
  id: string; card_id: string; due_date: string; interval_days: number;
  last_reviewed_at: string | null; status: "due" | "completed";
}

export type Difficulty = "easy" | "medium" | "hard";
export interface Question {
  id: string; chapter_id: string; kind: "mcq" | "descriptive"; difficulty: Difficulty; body: string;
  options: string[] | null; correct_option: number | null; explanation: string | null; marks: number;
  source: "sample" | "imported" | "ai_generated"; created_at: string;
}
export interface QuestionAttempt {
  id: string; question_id: string; mock_test_id: string | null; selected_option: number | null;
  answer_text: string | null; is_correct: boolean | null; marks_awarded: number | null;
  time_taken_sec: number | null; attempted_at: string;
}
export interface Bookmark { id: string; target_type: "question" | "resource" | "note" | "chapter"; target_id: string; created_at: string }

export interface MockTest { id: string; title: string; duration_min: number; negative_marking: number; total_marks: number; created_at: string }
export interface MockAnswer { position: number; selected: number | null; flagged: boolean; correct: boolean | null; marks: number }
export interface MockResult {
  id: string; mock_test_id: string; score: number; total: number;
  answers: Record<string, MockAnswer>; started_at: string; submitted_at: string;
}
export type MockResultWithTitle = MockResult & { title: string };
