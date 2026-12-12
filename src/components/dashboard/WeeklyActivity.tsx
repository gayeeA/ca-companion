import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

export interface DayHours { day: string; hours: number }

export function WeeklyActivity({ data }: { data: DayHours[] }) {
  const total = data.reduce((s, d) => s + d.hours, 0);
  return (
    <Card>
      <CardHeader title="Weekly study activity" subtitle="Completed self-study hours; coaching hours are tracked separately" />
      {total === 0 ? (
        <p className="rounded bg-surface-low p-6 text-center text-body-md text-on-surface-variant">
          No self-study hours logged in the last 7 days. Tick off a self-study task and it will show up here.
        </p>
      ) : (
        <div className="h-52" role="img" aria-label="Bar chart of completed self-study hours for the last seven days">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} />
              <YAxis hide />
              <Tooltip cursor={{ fill: "var(--surface-container-low)" }} formatter={(v: number) => [`${v} hrs`, "Self-study"]} />
              <Bar dataKey="hours" fill="var(--primary-container)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
