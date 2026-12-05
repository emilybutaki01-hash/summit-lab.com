import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

import { useTrainings } from "@/features/trainings/hooks/use-trainings";
import type {
  TrainingStatus,
} from "@/features/trainings/types";
import { usePermissions } from "@/features/auth/hooks/use-permissions";
import { PERMISSIONS } from "@/config/permissions.config";
import { routes } from "@/config/routes.config";

import TrainingStats from "@/admin/components/trainings/TrainingStats";
import TrainingFilters from "@/admin/components/trainings/TrainingFilters";
import TrainingTable from "@/admin/components/trainings/TrainingTable";

export default function TrainingManagementPage() {
  const { trainings, loading, error } = useTrainings();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TrainingStatus | "ALL">("ALL");

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.TRAINING_CREATE);
  const canUpdate = hasPermission(PERMISSIONS.TRAINING_UPDATE);

  const filteredTrainings = useMemo(() => {
    return trainings.filter((training) => {
      const matchesSearch =
        training.title.toLowerCase().includes(search.toLowerCase()) ||
        training.shortDescription.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "ALL" || training.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [trainings, search, status]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Training Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage training programmes and public announcements.
          </p>
        </div>

        {canCreate && (
          <Link
            to={routes.createTraining}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5b913f] px-5 py-3 text-sm font-semibold text-white hover:bg-[#477630]"
          >
            <Plus className="h-4 w-4" />
            Create training
          </Link>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-gray-500">Loading trainings...</p>
      ) : (
        <>
          <TrainingStats trainings={trainings} />
          <TrainingFilters
            search={search}
            status={status}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />
          <TrainingTable
            trainings={filteredTrainings}
            canUpdate={canUpdate}
          />
        </>
      )}
    </div>
  );
}