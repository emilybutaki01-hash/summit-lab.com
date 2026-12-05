import type { TrainingStatus } from "../types";

interface TrainingStatusBadgeProps {
  status: TrainingStatus;
}

const statusStyles: Record<TrainingStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PUBLISHED: "bg-green-100 text-green-800",
};

const statusLabels: Record<TrainingStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
};

export default function TrainingStatusBadge({
  status,
}: TrainingStatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}