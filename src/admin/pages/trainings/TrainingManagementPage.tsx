import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";

import { useTrainings } from "@/features/trainings/hooks/use-trainings";
import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training, TrainingFormValues, TrainingStatus } from "@/features/trainings/types";
import { usePermissions } from "@/features/auth/hooks/use-permissions";
import { PERMISSIONS } from "@/config/permissions.config";
import { routes } from "@/config/routes.config";

import TrainingStats from "@/admin/components/trainings/TrainingStats";
import TrainingFilters from "@/admin/components/trainings/TrainingFilters";
import TrainingTable from "@/admin/components/trainings/TrainingTable";

function toTrainingFormValues(training: Training, status: TrainingStatus): TrainingFormValues {
  return {
    categoryId: training.categoryId,
    departmentId: training.departmentId,
    title: training.title,
    shortDescription: training.shortDescription,
    description: training.description,
    objectives: training.objectives,
    learningOutcomes: training.learningOutcomes,
    defaultDeliveryMode: training.defaultDeliveryMode,
    durationHours: training.durationHours,
    fee: training.fee,
    certificateAwarded: training.certificateAwarded,
    featured: training.featured,
    status,
  };
}

export default function TrainingManagementPage() {
  const { trainings, loading, error, setTrainings } = useTrainings();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TrainingStatus | "ALL">("ALL");
  const [updating, setUpdating] = useState(false);
  const updatingRef = useRef(false);

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.TRAINING_CREATE);
  const canUpdate = hasPermission(PERMISSIONS.TRAINING_UPDATE);

  async function handlePublicationChange(training: Training, nextStatus: TrainingStatus): Promise<boolean> {
    if (updatingRef.current) return false;
    updatingRef.current = true;
    setUpdating(true);

    try {
      const updatedTraining = await trainingsService.update(
        training.id,
        toTrainingFormValues(training, nextStatus),
      );
      setTrainings((current) =>
        current.map((item) => item.id === updatedTraining.id ? updatedTraining : item),
      );
      toast.success(`Training ${nextStatus === "PUBLISHED" ? "published" : "unpublished"}.`);

      try {
        setTrainings(await trainingsService.list());
      } catch (cause) {
        const detail = cause instanceof Error ? ` ${cause.message}` : "";
        toast.error(`Training status was saved, but the dashboard could not refresh.${detail}`);
      }

      return true;
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : `Unable to ${nextStatus === "PUBLISHED" ? "publish" : "unpublish"} this training.`,
      );
      return false;
    } finally {
      updatingRef.current = false;
      setUpdating(false);
    }
  }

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
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Operations</p>
          <h1 className="page-title mt-1">Training management</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage training programmes and public announcements.
          </p>
        </div>

        {canCreate && (
          <Button size="lg" render={<Link to={routes.createTraining} />}>
            <Plus />
            Create training
          </Button>
        )}
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading trainings...</p>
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
            updating={updating}
            onPublicationChange={handlePublicationChange}
          />
        </>
      )}
    </div>
  );
}