import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PROGRESS, type ChapterProgress, type ProgressState } from "@/types/progress";
import type { NewTask, Profile, Task, TaskKind } from "@/types/planner";
import type { DataStore } from "./store";
import { check, createCloudRepo } from "./repo";
import type { Bookmark, MockResult, MockResultWithTitle, MockTest, Note, Question, QuestionAttempt, Resource, RevisionCard, RevisionSchedule } from "@/types/entities";

interface TaskRow {
  id: string; title: string; kind: TaskKind; chapter_id: string | null;
  task_date: string; start_time: string | null; duration_min: number; done: boolean;
}
const toTask = (r: TaskRow): Task => ({
  id: r.id, title: r.title, kind: r.kind, chapterId: r.chapter_id, taskDate: r.task_date,
  startTime: r.start_time ? r.start_time.slice(0, 5) : null, durationMin: r.duration_min, done: r.done,
});

/** Supabase backend. Row Level Security restricts every query to the signed-in user. */
export function createCloudStore(db: SupabaseClient, userId: string): DataStore {
  const repo = <T extends { id: string }>(table: string, orderBy: string, ascending = false, ownerColumn = "user_id") =>
    createCloudRepo<T>(db, { table, userId, orderBy, ascending, ownerColumn });
  return {
    notes: repo<Note>("notes", "updated_at"),
    resources: repo<Resource>("resources", "created_at"),
    cards: repo<RevisionCard>("revision_cards", "created_at"),
    schedule: repo<RevisionSchedule>("revision_schedule", "due_date", true),
    questions: repo<Question>("questions", "created_at", false, "owner_id"),
    attempts: repo<QuestionAttempt>("question_attempts", "attempted_at"),
    bookmarks: repo<Bookmark>("bookmarks", "created_at"),
    mocks: {
      async create(test, questionIds) {
        const t = check(await db.from("mock_tests").insert({ ...test, owner_id: userId }).select("*").single()) as MockTest;
        check(await db.from("mock_test_questions").insert(questionIds.map((q, i) => ({ mock_test_id: t.id, question_id: q, position: i + 1 }))));
        return t;
      },
      async saveResult(r) {
        return check(await db.from("mock_results").insert({ ...r, user_id: userId }).select("*").single()) as MockResult;
      },
      async listResults() {
        const rows = check(await db.from("mock_results").select("*, mock_tests(title)").order("submitted_at", { ascending: false }));
        return (rows as (MockResult & { mock_tests: { title: string } | null })[]).map(
          ({ mock_tests, ...r }): MockResultWithTitle => ({ ...r, title: mock_tests?.title ?? "Mock test" }),
        );
      },
    },
    async loadProgress() {
      const rows = check(await db.from("chapter_progress").select("chapter_id, coaching, study, practice, revision, updated_at"));
      const profile = check(await db.from("profiles").select("last_opened_chapter_id").eq("id", userId).maybeSingle());
      const chapters: ProgressState["chapters"] = {};
      for (const r of rows ?? [])
        chapters[r.chapter_id] = { coaching: r.coaching, study: r.study, practice: r.practice, revision: r.revision, updatedAt: r.updated_at };
      return { chapters, lastOpenedChapterId: profile?.last_opened_chapter_id ?? undefined };
    },
    async saveChapterProgress(chapterId, p: ChapterProgress) {
      const { coaching, study, practice, revision } = { ...DEFAULT_PROGRESS, ...p };
      check(await db.from("chapter_progress").upsert({ user_id: userId, chapter_id: chapterId, coaching, study, practice, revision }));
    },
    async saveLastOpened(chapterId) {
      check(await db.from("profiles").update({ last_opened_chapter_id: chapterId }).eq("id", userId));
    },
    async loadProfile() {
      const row = check(await db.from("profiles").select("full_name, language_pref").eq("id", userId).maybeSingle());
      return { fullName: row?.full_name ?? "", languagePref: (row?.language_pref ?? "en") as Profile["languagePref"] };
    },
    async saveProfile(patch) {
      const update: Record<string, string> = {};
      if (patch.fullName !== undefined) update.full_name = patch.fullName;
      if (patch.languagePref !== undefined) update.language_pref = patch.languagePref;
      check(await db.from("profiles").update(update).eq("id", userId));
    },
    async listTasks(from, to) {
      const rows = check(
        await db.from("study_tasks").select("*").gte("task_date", from).lte("task_date", to)
          .order("task_date").order("start_time", { nullsFirst: false }),
      );
      return (rows as TaskRow[]).map(toTask);
    },
    async addTask(t: NewTask) {
      const row = check(
        await db.from("study_tasks").insert({
          user_id: userId, title: t.title, kind: t.kind, chapter_id: t.chapterId,
          task_date: t.taskDate, start_time: t.startTime, duration_min: t.durationMin,
        }).select("*").single(),
      );
      return toTask(row as TaskRow);
    },
    async setTaskDone(id, done) {
      check(await db.from("study_tasks").update({ done, completed_at: done ? new Date().toISOString() : null }).eq("id", id));
    },
    async deleteTask(id) {
      check(await db.from("study_tasks").delete().eq("id", id));
    },
    async exportAll() {
      const tables = ["chapter_progress", "study_tasks", "notes", "resources", "revision_cards", "revision_schedule", "question_attempts", "bookmarks", "mock_results"];
      const [profile, ...rest] = await Promise.all([
        db.from("profiles").select("*").eq("id", userId).maybeSingle(),
        ...tables.map((t) => db.from(t).select("*")),
      ]);
      return { exportedAt: new Date().toISOString(), profile: check(profile), ...Object.fromEntries(tables.map((t, i) => [t, check(rest[i])])) };
    },
  };
}
