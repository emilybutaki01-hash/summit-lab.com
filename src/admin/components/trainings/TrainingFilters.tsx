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
      <input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search trainings..."
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#5b913f] sm:max-w-md"
      />

      <select
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as TrainingStatus | "ALL")
        }
        className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#5b913f]"
      >
        <option value="ALL">All statuses</option>
        <option value="DRAFT">Draft</option>
        <option value="PUBLISHED">Published</option>
      </select>
    </div>
  );
}