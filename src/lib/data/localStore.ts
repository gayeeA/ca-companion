import { DEFAULT_PROGRESS, type ChapterProgress, type ProgressState } from "@/types/progress";
import type { NewTask, Profile, Task } from "@/types/planner";
import type { DataStore } from "./store";
import { createLocalRepo, readJson, writeJson } from "./repo";
import { SAMPLE_QUESTIONS } from "@/data/sampleQuestions";
import type { MockResult, MockResultWithTitle, MockTest, Note, Resource, RevisionCard, RevisionSchedule, Question, QuestionAttempt, Bookmark } from "@/types/entities";

const KEYS = { progress: "ca-companion:progress:v1", tasks: "ca-companion:tasks:v1", profile: "ca-companion:profile:v1" };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Could not save to this browser's storage. It may be full or blocked.");
  }
}

/** Browser-only backend, used when Supabase is not configured. */
const K = (n: string) => `ca-companion:${n}:v1`;
const mockTests = () => readJson<MockTest[]>(K("mock-tests"), []);
const mockResults = () => readJson<MockResult[]>(K("mock-results"), []);

export const localStore: DataStore = {
  notes: createLocalRepo<Note>(K("notes"), { order: "updated_at" }),
  resources: createLocalRepo<Resource>(K("resources"), { order: "created_at" }),
  cards: createLocalRepo<RevisionCard>(K("cards"), { order: "created_at" }),
  schedule: createLocalRepo<RevisionSchedule>(K("schedule"), { order: "due_date", ascending: true }),
  questions: createLocalRepo<Question>(K("questions"), { order: "created_at", builtIn: SAMPLE_QUESTIONS }),
  attempts: createLocalRepo<QuestionAttempt>(K("attempts"), { order: "attempted_at" }),
  bookmarks: createLocalRepo<Bookmark>(K("bookmarks"), { order: "created_at" }),
  mocks: {
    async create(test) {
      const t: MockTest = { ...test, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      writeJson(K("mock-tests"), [...mockTests(), t]);
      return t;
    },
    async saveResult(r) {
      const res: MockResult = { ...r, id: crypto.randomUUID(), submitted_at: new Date().toISOString() };
      writeJson(K("mock-results"), [...mockResults(), res]);
      return res;
    },
    async listResults() {
      const titles = new Map(mockTests().map((t) => [t.id, t.title]));
      return mockResults()
        .map((r): MockResultWithTitle => ({ ...r, title: titles.get(r.mock_test_id) ?? "Mock test" }))
        .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
    },
  },
  async loadProgress() {
    return read<ProgressState>(KEYS.progress, { chapters: {} });
  },
  async saveChapterProgress(chapterId, p: ChapterProgress) {
    const s = read<ProgressState>(KEYS.progress, { chapters: {} });
    s.chapters[chapterId] = { ...DEFAULT_PROGRESS, ...p };
    write(KEYS.progress, s);
  },
  async saveLastOpened(chapterId) {
    const s = read<ProgressState>(KEYS.progress, { chapters: {} });
    s.lastOpenedChapterId = chapterId;
    write(KEYS.progress, s);
  },
  async loadProfile() {
    return read<Profile>(KEYS.profile, { fullName: "Pooja", languagePref: "en" });
  },
  async saveProfile(patch) {
    write(KEYS.profile, { ...read<Profile>(KEYS.profile, { fullName: "Pooja", languagePref: "en" }), ...patch });
  },
  async listTasks(from, to) {
    return read<Task[]>(KEYS.tasks, [])
      .filter((t) => t.taskDate >= from && t.taskDate <= to)
      .sort((a, b) => (a.taskDate + (a.startTime ?? "99:99")).localeCompare(b.taskDate + (b.startTime ?? "99:99")));
  },
  async addTask(t: NewTask) {
    const task: Task = { ...t, id: crypto.randomUUID(), done: false };
    write(KEYS.tasks, [...read<Task[]>(KEYS.tasks, []), task]);
    return task;
  },
  async setTaskDone(id, done) {
    write(KEYS.tasks, read<Task[]>(KEYS.tasks, []).map((t) => (t.id === id ? { ...t, done } : t)));
  },
  async deleteTask(id) {
    write(KEYS.tasks, read<Task[]>(KEYS.tasks, []).filter((t) => t.id !== id));
  },
  async exportAll() {
    return {
      exportedAt: new Date().toISOString(),
      profile: read(KEYS.profile, null),
      progress: read(KEYS.progress, null),
      tasks: read(KEYS.tasks, []),
      notes: await this.notes.list(),
      resources: await this.resources.list(),
      cards: await this.cards.list(),
      schedule: await this.schedule.list(),
      attempts: await this.attempts.list(),
      bookmarks: await this.bookmarks.list(),
      mockResults: await this.mocks.listResults(),
    };
  },
};
