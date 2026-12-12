import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { CHAPTERS, PAPERS, chaptersOf } from "@/data/syllabus";
import { useProgress } from "@/context/ProgressContext";
import { countWhere, masteryPercent } from "@/lib/mastery";
import { useCollection } from "@/hooks/useCollection";
import { useData } from "@/context/DataContext";
import { getChapter } from "@/data/syllabus";
import { percent } from "@/lib/scoring";
import type { DataStore } from "@/lib/data/store";
import type { MockResultWithTitle } from "@/types/entities";

const pickA = (s: DataStore) => s.attempts;
const pickQ = (s: DataStore) => s.questions;

const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));

export default function Progress() {
  const { get, loading } = useProgress();
  const { store } = useData();
  const attempts = useCollection(pickA);
  const questions = useCollection(pickQ);
  const [mocks, setMocks] = useState<MockResultWithTitle[]>([]);
  useEffect(() => { store.mocks.listResults().then(setMocks).catch(() => setMocks([])); }, [store]);

  const stats = useMemo(() => {
    const graded = attempts.items.filter((a) => a.is_correct !== null);
    const correct = graded.filter((a) => a.is_correct).length;
    const byChapter = new Map<string, { right: number; total: number }>();
    const chapterOf = new Map(questions.items.map((q) => [q.id, q.chapter_id]));
    for (const a of graded) {
      const ch = chapterOf.get(a.question_id);
      if (!ch) continue;
      const e = byChapter.get(ch) ?? { right: 0, total: 0 };
      e.total++; if (a.is_correct) e.right++;
      byChapter.set(ch, e);
    }
    const weakest = [...byChapter.entries()].filter(([, v]) => v.total >= 3)
      .map(([id, v]) => ({ id, accuracy: percent(v.right, v.total), total: v.total })).sort((a, b) => a.accuracy - b.accuracy).slice(0, 5);
    return { answered: graded.length, accuracy: percent(correct, graded.length), weakest };
  }, [attempts.items, questions.items]);
  const trend = [...mocks].reverse().map((m, i) => ({ name: `Test ${i + 1}`, pct: percent(m.score, m.total) }));
  if (loading) return <p role="status" className="text-body-md text-on-surface-variant">Loading…</p>;

  const weak = CHAPTERS.filter((c) => get(c.id).study === "needs_revision" || get(c.id).revision === "due");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg">My Progress</h1>
        <p className="text-body-md text-on-surface-variant">Each stage is shown on its own, so you can see exactly where you're behind.</p>
      </div>
      <Card className="flex items-center justify-between">
        <div><p className="text-body-sm text-on-surface-variant">Overall mastery</p><p className="tabular font-heading text-headline-lg">{masteryPercent(CHAPTERS, get)}%</p></div>
        <p className="max-w-sm text-body-sm text-on-surface-variant">Self-study "Understood" plus practice "Completed", across all {CHAPTERS.length} syllabus units.</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {PAPERS.map((p) => {
          const ch = chaptersOf(p.id);
          const rows = [
            { label: "Coaching completed", n: countWhere(ch, get, (x) => x.coaching === "completed") },
            { label: "Self-study understood", n: countWhere(ch, get, (x) => x.study === "understood") },
            { label: "Practice completed", n: countWhere(ch, get, (x) => x.practice === "completed") },
            { label: "Revision completed", n: countWhere(ch, get, (x) => x.revision === "completed") },
          ];
          return (
            <Card key={p.id}>
              <CardHeader title={p.name} subtitle={`Paper ${p.number} · ${ch.length} units`} />
              <div className="space-y-3">
                {rows.map((r) => (
                  <div key={r.label}>
                    <div className="flex justify-between text-body-sm"><span>{r.label}</span><span className="tabular text-on-surface-variant">{r.n} / {ch.length}</span></div>
                    <ProgressBar value={pct(r.n, ch.length)} label={`${p.name}: ${r.label}`} className="mt-1" />
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader title="Needs attention" subtitle="Self-study marked 'Needs revision' or revision due" />
        {weak.length === 0 ? (
          <p className="rounded bg-surface-low p-5 text-center text-body-md text-on-surface-variant">Nothing flagged. Mark a unit as "Needs revision" or "Due" in its workspace and it will appear here.</p>
        ) : (
          <ul className="divide-y divide-outline-variant">
            {weak.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                <Link to={`/subjects/${c.paperId}/${c.id}`} className="text-body-md font-semibold hover:underline">{c.title}</Link>
                <span className="flex gap-1.5">
                  {get(c.id).study === "needs_revision" && <Badge tone="warning">Needs revision</Badge>}
                  {get(c.id).revision === "due" && <Badge tone="warning">Revision due</Badge>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><p className="text-body-sm text-on-surface-variant">Practice accuracy</p><p className="tabular font-heading text-headline-lg">{stats.answered ? `${stats.accuracy}%` : "–"}</p><p className="tabular text-body-sm text-on-surface-variant">{stats.answered} graded answers</p></Card>
        <Card><p className="text-body-sm text-on-surface-variant">Mock exams taken</p><p className="tabular font-heading text-headline-lg">{mocks.length}</p></Card>
        <Card><p className="text-body-sm text-on-surface-variant">Average mock score</p><p className="tabular font-heading text-headline-lg">{mocks.length ? `${Math.round(trend.reduce((s, t) => s + t.pct, 0) / trend.length)}%` : "–"}</p></Card>
      </div>
      <Card>
        <CardHeader title="Mock score trend" subtitle="Percentage per mock exam, oldest to newest" />
        {trend.length === 0 ? <p className="rounded bg-surface-low p-5 text-center text-body-md text-on-surface-variant">Take a mock exam to see your trend.</p> : (
          <div className="h-52" role="img" aria-label="Bar chart of mock exam percentages">
            <ResponsiveContainer width="100%" height="100%"><BarChart data={trend}><XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} /><YAxis domain={[0, 100]} hide /><Tooltip formatter={(v: number) => [`${v}%`, "Score"]} /><Bar dataKey="pct" fill="var(--primary-container)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
          </div>
        )}
      </Card>
      <Card>
        <CardHeader title="Weakest chapters by accuracy" subtitle="Chapters with at least 3 graded answers" />
        {stats.weakest.length === 0 ? <p className="rounded bg-surface-low p-5 text-center text-body-md text-on-surface-variant">Answer a few more questions in Practice Zone to see this.</p> : (
          <ul className="divide-y divide-outline-variant">
            {stats.weakest.map((w) => <li key={w.id} className="flex justify-between py-2.5"><span className="font-semibold">{getChapter(w.id)?.title}</span><span className="tabular text-body-md text-on-surface-variant">{w.accuracy}% of {w.total}</span></li>)}
          </ul>
        )}
      </Card>
    </div>
  );
}
