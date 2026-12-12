import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StageBadges } from "@/components/subjects/StageBadges";
import { SyllabusNotice } from "@/components/subjects/SyllabusNotice";
import { chaptersOf, getPaper } from "@/data/syllabus";
import { useProgress } from "@/context/ProgressContext";
import { masteryPercent } from "@/lib/mastery";

type Filter = "all" | "revision_due" | "not_taught" | "needs_work";

export default function SubjectDetail() {
  const { paperId = "" } = useParams();
  const paper = getPaper(paperId);
  const { get } = useProgress();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const all = useMemo(() => (paper ? chaptersOf(paper.id) : []), [paper]);
  const shown = all.filter((c) => {
    const p = get(c.id);
    if (query && !c.title.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (filter === "revision_due") return p.revision === "due";
    if (filter === "not_taught") return p.coaching === "not_taught";
    if (filter === "needs_work") return p.study === "needs_revision";
    return true;
  });

  if (!paper) return <Navigate to="/subjects" replace />;
  const mastery = masteryPercent(all, get);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-body-sm text-on-surface-variant">
        <Link to="/subjects" className="hover:underline">My Subjects</Link> / <span className="font-semibold text-on-surface">Paper {paper.number}: {paper.name}</span>
      </nav>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex gap-2"><Badge tone="info"><span className="tabular">{paper.marks}</span>&nbsp;Marks</Badge><Badge tone="primary">{paper.format}</Badge></div>
          <h1 className="text-headline-lg">{paper.name}</h1>
        </div>
        <Card className="w-full px-5 py-3 md:w-72">
          <div className="flex justify-between text-body-sm"><span className="text-on-surface-variant">Mastery</span><span className="tabular font-semibold">{mastery}%</span></div>
          <ProgressBar value={mastery} label={`${paper.name} mastery`} className="mt-1.5" />
        </Card>
      </div>
      <SyllabusNotice />

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search chapters</span>
          <Search size={16} className="absolute left-3 top-3 text-on-surface-variant" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search chapters"
            className="h-10 w-full rounded border border-outline-variant bg-surface-lowest pl-9 pr-3 text-body-md" />
        </label>
        <label>
          <span className="sr-only">Filter chapters</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}
            className="h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md sm:w-56">
            <option value="all">All chapters</option>
            <option value="not_taught">Not taught in coaching yet</option>
            <option value="needs_work">Self-study needs revision</option>
            <option value="revision_due">Revision due</option>
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <Card className="py-10 text-center text-body-md text-on-surface-variant">No chapters match. Clear the search or change the filter.</Card>
      ) : (
        <ul className="space-y-3">
          {shown.map((c) => (
            <li key={c.id}>
              <Link to={`/subjects/${paper.id}/${c.id}`} className="block rounded-md">
                <Card className="transition-colors duration-120 hover:border-outline">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-label-md text-on-surface-variant">
                        Unit <span className="tabular">{c.order}</span>{c.group ? ` · ${c.group}` : ""}{c.weightage ? ` · Weightage ${c.weightage}` : ""}
                      </p>
                      <h2 className="text-title-md font-semibold">{c.title}</h2>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-body-sm font-semibold text-primary">Open workspace <ChevronRight size={16} aria-hidden /></span>
                  </div>
                  <StageBadges progress={get(c.id)} />
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
