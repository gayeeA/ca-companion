import { BookOpen, Clock, RefreshCcw, PenLine, Sparkles, Play } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { StatCard } from "@/components/dashboard/StatCard";
import { SubjectProgressCard } from "@/components/dashboard/SubjectProgressCard";
import { TodayTargets } from "@/components/dashboard/TodayTargets";
import { WeeklyActivity } from "@/components/dashboard/WeeklyActivity";
import { EXAM_LABEL, daysUntilExam } from "@/config/app";
import { useData } from "@/context/DataContext";
import { useEffect, useState } from "react";
import { percent } from "@/lib/scoring";
import type { MockResultWithTitle } from "@/types/entities";
import { useTasks } from "@/hooks/useTasks";
import { useCollection } from "@/hooks/useCollection";
import type { DataStore } from "@/lib/data/store";
import { addDays, parseISODate, toISODate } from "@/lib/dates";
import { CHAPTERS, PAPERS, chaptersOf, getChapter, getPaper } from "@/data/syllabus";
import { useProgress } from "@/context/ProgressContext";
import { countWhere, masteryPercent } from "@/lib/mastery";

const pickSchedule = (s: DataStore) => s.schedule;

function greeting(h = new Date().getHours()): string {
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Dashboard() {
  const { profile, store } = useData();
  const [recent, setRecent] = useState<MockResultWithTitle[]>([]);
  useEffect(() => { store.mocks.listResults().then((r) => setRecent(r.slice(0, 3))).catch(() => setRecent([])); }, [store]);
  const today = toISODate(new Date());
  const weekFrom = addDays(today, -6);
  const { tasks, loading, toggle } = useTasks(weekFrom, today);
  const todayTasks = tasks.filter((t) => t.taskDate === today);
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekFrom, i);
    const mins = tasks.filter((t) => t.taskDate === date && t.done && t.kind === "self_study").reduce((m, t) => m + t.durationMin, 0);
    return { day: parseISODate(date).toLocaleDateString("en-IN", { weekday: "short" }), hours: Math.round((mins / 60) * 10) / 10 };
  });
  const weekHours = Math.round(weekly.reduce((s, d) => s + d.hours, 0) * 10) / 10;
  const { get, lastOpenedChapterId } = useProgress();
  const overall = masteryPercent(CHAPTERS, get);
  const { items: schedule } = useCollection(pickSchedule);
  const dueChapters = countWhere(CHAPTERS, get, (p) => p.revision === "due");
  const dueCards = schedule.filter((r) => r.due_date <= toISODate(new Date())).length;
  const dueCount = dueChapters + dueCards;
  const last = lastOpenedChapterId ? getChapter(lastOpenedChapterId) : undefined;
  const lastPaper = last ? getPaper(last.paperId) : undefined;
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-display-mobile sm:text-display-lg">{greeting()}{profile.fullName ? `, ${profile.fullName}` : ""}</h1>
          <p className="mt-1 text-body-md text-on-surface-variant">
            Your coaching classes and self-study targets for today are below.
          </p>
        </div>
        <Card className="flex gap-8 px-5 py-3">
          <div>
            <p className="text-label-md text-on-surface-variant">Exam countdown</p>
            <p className="tabular font-mono text-title-lg font-semibold text-primary">{daysUntilExam()} Days</p>
          </div>
          <div>
            <p className="text-label-md text-on-surface-variant">Target attempt</p>
            <p className="text-title-lg font-semibold">{EXAM_LABEL}</p>
          </div>
        </Card>
      </section>

      <section aria-label="Quick actions" className="flex flex-wrap gap-2">
        <LinkButton to="/subjects"><Play size={16} aria-hidden /> Continue Learning</LinkButton>
        <LinkButton to="/revision" variant="secondary"><RefreshCcw size={16} aria-hidden /> Start Due Revisions</LinkButton>
        <LinkButton to="/practice" variant="secondary"><PenLine size={16} aria-hidden /> Practice MCQs</LinkButton>
        <LinkButton to="/ai-tutor" variant="secondary"><Sparkles size={16} aria-hidden /> Ask AI Tutor</LinkButton>
      </section>

      <section aria-label="Key numbers" className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Overall syllabus completion" value={`${overall}%`} hint="Self-study understood + practice completed" icon={<BookOpen size={18} aria-hidden />} />
        <StatCard label="Self-study, last 7 days" value={`${weekHours} hrs`} hint="Completed tasks; coaching not included" icon={<Clock size={18} aria-hidden />} />
        <StatCard label="Revisions due" value={`${dueCount}`} hint={dueCount ? `${dueCards} flashcards · ${dueChapters} chapters` : "Nothing due right now"} icon={<RefreshCcw size={18} aria-hidden />} />
      </section>

      <section aria-labelledby="subjects-h">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="subjects-h" className="font-heading text-headline-md">Subject-wise progress</h2>
          <LinkButton to="/subjects" variant="ghost" className="h-8 px-2">View all subjects</LinkButton>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PAPERS.map((p) => {
            const ch = chaptersOf(p.id);
            const taught = countWhere(ch, get, (x) => x.coaching === "completed");
            return (
              <SubjectProgressCard key={p.id} to={`/subjects/${p.id}`} paper={`Paper ${p.number}`} marks={p.marks}
                name={p.name} mastery={masteryPercent(ch, get)} note={`${taught} of ${ch.length} units taught in coaching`} />
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <TodayTargets tasks={todayTasks} loading={loading} onToggle={toggle} />
          <WeeklyActivity data={weekly} />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Continue learning" />
            {last && lastPaper ? (
              <>
                <p className="text-label-md text-on-surface-variant">Paper {lastPaper.number}: {lastPaper.name}</p>
                <p className="mt-1 text-title-md font-semibold">{last.title}</p>
                <LinkButton to={`/subjects/${last.paperId}/${last.id}`} className="mt-3 w-full">Open Chapter</LinkButton>
              </>
            ) : (
              <>
                <p className="rounded bg-surface-low p-4 text-body-md text-on-surface-variant">
                  Open a chapter and it will show up here so you can pick up where you left off.
                </p>
                <LinkButton to="/subjects" className="mt-3 w-full">Open My Subjects</LinkButton>
              </>
            )}
          </Card>
          <Card>
            <CardHeader title="Upcoming revision reminders" />
            {dueCount === 0 ? (
              <p className="rounded bg-surface-low p-4 text-body-md text-on-surface-variant">
                Nothing is due. Add flashcards in the Revision Centre and they will be scheduled for you.
              </p>
            ) : (
              <>
                <p className="tabular text-body-md">{dueCards} flashcard{dueCards === 1 ? "" : "s"} and {dueChapters} chapter{dueChapters === 1 ? "" : "s"} due.</p>
                <LinkButton to="/revision" className="mt-3 w-full">Start revision</LinkButton>
              </>
            )}
          </Card>
          <Card>
            <CardHeader title="Recently attempted tests" />
            {recent.length === 0 ? (
              <p className="rounded bg-surface-low p-4 text-body-md text-on-surface-variant">
                You haven't attempted a test yet. Your latest scores will show here.
              </p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {recent.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-body-md">
                    <span className="min-w-0 truncate">{r.title}</span>
                    <span className="tabular shrink-0 font-semibold">{r.score} / {r.total} <span className="text-on-surface-variant">({percent(r.score, r.total)}%)</span></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
