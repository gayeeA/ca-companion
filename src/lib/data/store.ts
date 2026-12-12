import type { ChapterProgress, ProgressState } from "@/types/progress";
import type { NewTask, Profile, Task } from "@/types/planner";
import type {
  Bookmark, MockResult, MockResultWithTitle, MockTest, Note, Question, QuestionAttempt, Resource, RevisionCard, RevisionSchedule,
} from "@/types/entities";
import type { Repo } from "./repo";

export interface MockApi {
  create(test: Omit<MockTest, "id" | "created_at">, questionIds: string[]): Promise<MockTest>;
  saveResult(r: Omit<MockResult, "id" | "submitted_at">): Promise<MockResult>;
  listResults(): Promise<MockResultWithTitle[]>;
}

/** Everything the UI needs from persistence. One implementation per backend. */
export interface DataStore {
  loadProgress(): Promise<ProgressState>;
  saveChapterProgress(chapterId: string, p: ChapterProgress): Promise<void>;
  saveLastOpened(chapterId: string): Promise<void>;
  loadProfile(): Promise<Profile>;
  saveProfile(patch: Partial<Profile>): Promise<void>;
  listTasks(fromDate: string, toDate: string): Promise<Task[]>;
  addTask(t: NewTask): Promise<Task>;
  setTaskDone(id: string, done: boolean): Promise<void>;
  deleteTask(id: string): Promise<void>;
  notes: Repo<Note>;
  resources: Repo<Resource>;
  cards: Repo<RevisionCard>;
  schedule: Repo<RevisionSchedule>;
  questions: Repo<Question>;
  attempts: Repo<QuestionAttempt>;
  bookmarks: Repo<Bookmark>;
  mocks: MockApi;
  exportAll(): Promise<unknown>;
}
