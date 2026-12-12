import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

interface Props { label: string; value: string; hint: string; icon: ReactNode }

export function StatCard({ label, value, hint, icon }: Props) {
  return (
    <Card>
      <div className="flex items-center justify-between text-on-surface-variant">
        <p className="text-body-sm">{label}</p>
        {icon}
      </div>
      <p className="tabular mt-2 font-heading text-headline-lg">{value}</p>
      <p className="mt-1 text-body-sm text-on-surface-variant">{hint}</p>
    </Card>
  );
}
