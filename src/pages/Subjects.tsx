import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { SyllabusNotice } from "@/components/subjects/SyllabusNotice";
import { PAPERS, chaptersOf } from "@/data/syllabus";
import { useProgress } from "@/context/ProgressContext";
import { countWhere, masteryPercent } from "@/lib/mastery";

export default function Subjects() {
  const { get } = useProgress();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-headline-lg">My Subjects</h1>
        <p className="text-body-md text-on-surface-variant">Four papers, <span className="tabular">400</span> marks in total.</p>
      </div>
      <SyllabusNotice />
      <div className="grid gap-4 md:grid-cols-2">
        {PAPERS.map((p) => {
          const chapters = chaptersOf(p.id);
          const mastery = masteryPercent(chapters, get);
          const taught = countWhere(chapters, get, (x) => x.coaching === "completed");
          const understood = countWhere(chapters, get, (x) => x.study === "understood");
          return (
            <Link key={p.id} to={`/subjects/${p.id}`} className="block rounded-md">
              <Card className="h-full transition-colors duration-120 hover:border-outline">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-label-md text-on-surface-variant">Paper {p.number} · <span className="tabular">{p.marks}</span> Marks</p>
                  <Badge tone="primary">{p.format}</Badge>
                </div>
                <h2 className="mt-1 font-heading text-headline-md">{p.name}</h2>
                <div className="mt-4 flex justify-between text-body-sm">
                  <span className="text-on-surface-variant">Mastery</span>
                  <span className="tabular font-semibold">{mastery}%</span>
                </div>
                <ProgressBar value={mastery} label={`${p.name} mastery`} className="mt-1.5" />
                <dl className="tabular mt-4 grid grid-cols-3 gap-2 text-body-sm">
                  <div><dt className="text-on-surface-variant">Chapters</dt><dd className="font-semibold">{chapters.length}</dd></div>
                  <div><dt className="text-on-surface-variant">Taught</dt><dd className="font-semibold">{taught}</dd></div>
                  <div><dt className="text-on-surface-variant">Understood</dt><dd className="font-semibold">{understood}</dd></div>
                </dl>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
