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
          className="rounded-xl border border-gray-200 bg-white p-6"
        >
          <p className="text-sm font-medium text-gray-500">
            {stat.label}
          </p>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}