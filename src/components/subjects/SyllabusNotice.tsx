import { Info } from "lucide-react";
import { SYLLABUS_META } from "@/data/syllabus";

export function SyllabusNotice() {
  if (SYLLABUS_META.verifiedAgainstOfficialMay2027) return null;
  return (
    <div role="note" className="flex gap-3 rounded border border-outline-variant bg-info-container p-3 text-body-sm text-info-on-container">
      <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
      <p>
        Chapter list is based on the ICAI new-scheme syllabus as published by a third party (Jan 2024). It has not yet been
        checked against the official May 2027 syllabus. Titles follow syllabus headings, not ICAI study-material chapter numbers.
        Confirm on <a className="font-semibold underline" href={SYLLABUS_META.officialUrl} target="_blank" rel="noreferrer">icai.org</a>.
      </p>
    </div>
  );
}
