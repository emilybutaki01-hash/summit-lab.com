import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import type { Training } from "@/features/trainings/types";
import type { TrainingStatus } from "@/features/trainings/types";
import TrainingPublicationDialog from "@/features/trainings/components/TrainingPublicationDialog";
import TrainingStatusBadge from "@/features/trainings/components/TrainingStatusBadge";
import { routes } from "@/config/routes.config";

interface TrainingTableProps {
  trainings: Training[];
  canUpdate: boolean;
  updating: boolean;
  onPublicationChange: (training: Training, status: TrainingStatus) => Promise<boolean>;
}

export default function TrainingTable({
  trainings,
  canUpdate,
  updating,
  onPublicationChange,
}: TrainingTableProps) {
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);

  if (trainings.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <h3 className="font-semibold text-foreground">
          No training programmes found
        </h3>

        <p className="mt-2 text-sm text-muted-foreground">
          Create a training programme or adjust your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-semibold">Training</th>
              <th className="px-6 py-4 font-semibold">Duration</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {trainings.map((training) => (
              <tr key={training.id} className="transition-colors hover:bg-muted/30">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-semibold text-foreground">
                        {training.title}
                      </p>

                      <p className="mt-1 max-w-xs truncate text-muted-foreground">
                        {training.shortDescription}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 text-muted-foreground">
                  {training.durationHours} hours · {training.defaultDeliveryMode}
                </td>

                <td className="px-6 py-4">
                  <TrainingStatusBadge status={training.status} />
                </td>

                <td className="px-6 py-4">
                  <div className="flex flex-wrap justify-end gap-2">
                    {canUpdate && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updating}
                        onClick={() => setSelectedTraining(training)}
                      >
                        {training.status === "DRAFT" ? "Publish" : "Unpublish"}
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      render={<Link to={routes.previewTrainingFor(training.id)} />}
                    >
                      <Eye /> Preview
                    </Button>

                    {canUpdate && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        render={<Link to={routes.editTrainingFor(training.id)} />}
                      >
                        <Pencil /> Edit
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TrainingPublicationDialog
        training={selectedTraining}
        loading={updating}
        onCancel={() => setSelectedTraining(null)}
        onConfirm={() => {
            if (!selectedTraining) return Promise.resolve(false);
            const nextStatus = selectedTraining.status === "DRAFT" ? "PUBLISHED" : "DRAFT";
            return onPublicationChange(selectedTraining, nextStatus);
        }}
      />
    </div>
  );
}