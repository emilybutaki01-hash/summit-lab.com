import type { Training } from "@/features/trainings/types";

interface TrainingStatsProps {
  trainings: Training[];
}

export default function TrainingStats({
  trainings,
}: TrainingStatsProps) {
  const stats = [
    {
      label: "Total trainings",
      value: trainings.length,
    },
    {
      label: "Published",
      value: trainings.filter((item) => item.status === "PUBLISHED").length,
    },
    {
      label: "Drafts",
      value: trainings.filter((item) => item.status === "DRAFT").length,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <p className="text-sm font-medium text-muted-foreground">
            {stat.label}
          </p>

          <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}