import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface Props { to: string; paper: string; marks: number; name: string; mastery: number; note: string }

export function SubjectProgressCard({ to, paper, marks, name, mastery, note }: Props) {
  return (
    <Link to={to} className="block rounded-md focus-visible:outline-offset-2">
      <Card className="h-full transition-colors duration-120 hover:border-outline">
        <p className="text-label-md text-on-surface-variant">
          {paper} · <span className="tabular">{marks}</span> Marks
        </p>
        <h3 className="mt-1 text-title-md font-semibold" style={{ fontFamily: "inherit" }}>{name}</h3>
        <div className="mt-4 flex items-center justify-between text-body-sm">
          <span className="text-on-surface-variant">Mastery</span>
          <span className="tabular font-semibold">{mastery}%</span>
        </div>
        <ProgressBar value={mastery} label={`${name} mastery`} className="mt-1.5" />
        <p className="mt-3 text-body-sm text-on-surface-variant">{note}</p>
      </Card>
    </Link>
  );
}
