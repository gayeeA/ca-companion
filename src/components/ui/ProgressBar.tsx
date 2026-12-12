import { cn } from "@/lib/utils";

interface Props {
  value: number; // 0-100
  label: string;
  className?: string;
}

export function ProgressBar({ value, label, className }: Props) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-container", className)}
    >
      <div className="h-full rounded-full bg-primary-container transition-[width] duration-200" style={{ width: `${pct}%` }} />
    </div>
  );
}
