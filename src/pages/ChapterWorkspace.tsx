import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { STAGES } from "@/data/statuses";
import { getChapter, getPaper } from "@/data/syllabus";
import { useProgress } from "@/context/ProgressContext";
import type { ChapterProgress } from "@/types/progress";

const TABS = ["Overview", "Learn", "Practice", "Revise", "Test"] as const;
type Tab = (typeof TABS)[number];

const LATER: Record<Exclude<Tab, "Overview">, { text: string; to: string; label: string }> = {
  Learn: { text: "Saved videos, links and your notes for this chapter will appear here (Milestone 4).", to: "/library", label: "Open Study Library" },
  Practice: { text: "Chapter-wise questions arrive with the question bank (Milestone 5).", to: "/practice", label: "Open Practice Zone" },
  Revise: { text: "Flashcards and revision scheduling arrive in Milestone 4.", to: "/revision", label: "Open Revision Centre" },
  Test: { text: "Chapter tests arrive with Mock Exams (Milestone 5).", to: "/mocks", label: "Open Mock Exams" },
};

export default function ChapterWorkspace() {
  const { paperId = "", chapterId = "" } = useParams();
  const chapter = getChapter(chapterId);
  const paper = getPaper(paperId);
  const { get, update, markOpened } = useProgress();
  const [tab, setTab] = useState<Tab>("Overview");

  useEffect(() => { if (chapter) markOpened(chapter.id); }, [chapter, markOpened]);

  if (!chapter || !paper || chapter.paperId !== paper.id) return <Navigate to="/subjects" replace />;
  const progress = get(chapter.id);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-body-sm text-on-surface-variant">
        <Link to="/subjects" className="hover:underline">My Subjects</Link> / <Link to={`/subjects/${paper.id}`} className="hover:underline">{paper.name}</Link> / <span className="font-semibold text-on-surface">Unit {chapter.order}</span>
      </nav>
      <div>
        <p className="text-label-md text-on-surface-variant">Paper {paper.number}: {paper.name}{chapter.group ? ` · ${chapter.group}` : ""}</p>
        <h1 className="text-headline-lg">{chapter.title}</h1>
        {chapter.weightage && <Badge tone="info" className="mt-2">Weightage {chapter.weightage}</Badge>}
      </div>

      <div role="tablist" aria-label="Chapter sections" className="flex gap-1 overflow-x-auto border-b border-outline-variant">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={cn("whitespace-nowrap border-b-2 px-4 py-2 text-body-md font-semibold transition-colors duration-120",
              tab === t ? "border-primary-container text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface")}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Overview" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Topics covered" subtitle="As listed in the syllabus heading for this unit" />
            <ul className="list-disc space-y-1.5 pl-5 text-body-md">
              {chapter.topics.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Your progress" subtitle="Each stage is tracked on its own" />
            <div className="space-y-4">
              {STAGES.map((s) => (
                <label key={s.key} className="block">
                  <span className="text-label-md text-on-surface-variant">{s.label}</span>
                  <select
                    value={progress[s.key]}
                    onChange={(e) => update(chapter.id, { [s.key]: e.target.value } as Partial<ChapterProgress>)}
                    className="mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md"
                  >
                    {s.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="mt-4 text-body-sm text-on-surface-variant">Saved in this browser for now. Moves to your account in Milestone 3.</p>
          </Card>
        </div>
      ) : (
        <Card className="py-10 text-center">
          <p className="mx-auto max-w-md text-body-md text-on-surface-variant">{LATER[tab].text}</p>
          <LinkButton to={LATER[tab].to} variant="secondary" className="mt-4">{LATER[tab].label}</LinkButton>
        </Card>
      )}
    </div>
  );
}
