import { Badge } from "@/components/ui/Badge";
import { STAGES, optionFor } from "@/data/statuses";
import type { ChapterProgress } from "@/types/progress";

export function StageBadges({ progress }: { progress: ChapterProgress }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
      {STAGES.map((s) => {
        const o = optionFor(s.key, progress);
        return (
          <div key={s.key}>
            <dt className="text-label-sm text-on-surface-variant">{s.label}</dt>
            <dd className="mt-0.5"><Badge tone={o.tone}>{o.label}</Badge></dd>
          </div>
        );
      })}
    </dl>
  );
}
