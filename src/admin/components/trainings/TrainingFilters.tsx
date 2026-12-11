import { Input } from "@/shared/components/forms/input";
import type { TrainingStatus } from "@/features/trainings/types";

interface TrainingFiltersProps {
  search: string;
  status: TrainingStatus | "ALL";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TrainingStatus | "ALL") => void;
}

export default function TrainingFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: TrainingFiltersProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <Input
        aria-label="Search trainings"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search trainings..."
        className="h-10 w-full sm:max-w-md"
      />

      <select
        aria-label="Filter trainings by status"
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as TrainingStatus | "ALL")
        }
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <option value="ALL">All statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="PUBLISHED">Published</option>
      </select>
    </div>
  );
}