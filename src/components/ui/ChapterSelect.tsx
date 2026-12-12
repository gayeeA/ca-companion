import { CHAPTERS, PAPERS } from "@/data/syllabus";
import { inputClass } from "./Field";

interface Props { value: string; onChange: (v: string) => void; blankLabel?: string; className?: string; ariaLabel?: string }

export function ChapterSelect({ value, onChange, blankLabel = "No chapter", className, ariaLabel }: Props) {
  return (
    <select aria-label={ariaLabel} className={className ?? inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{blankLabel}</option>
      {PAPERS.map((p) => (
        <optgroup key={p.id} label={`Paper ${p.number}: ${p.name}`}>
          {CHAPTERS.filter((c) => c.paperId === p.id).map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </optgroup>
      ))}
    </select>
  );
}
