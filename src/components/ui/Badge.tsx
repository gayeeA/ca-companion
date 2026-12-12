import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Tone = "neutral" | "success" | "warning" | "info" | "primary";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-container text-on-surface-variant",
  success: "bg-success-container text-success-on-container",
  warning: "bg-warning-container text-warning-on-container",
  info: "bg-info-container text-info-on-container",
  primary: "bg-secondary-container text-secondary-on-container",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-label-md font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}
