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
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <h3 className="font-semibold text-gray-900">
          No training programmes found
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Create a training programme or adjust your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Training</th>
              <th className="px-6 py-4 font-semibold">Duration</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {trainings.map((training) => (
              <tr key={training.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {training.title}
                      </p>

                      <p className="mt-1 max-w-xs truncate text-gray-500">
                        {training.shortDescription}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 text-gray-600">
                  {training.durationHours} hours · {training.defaultDeliveryMode}
                </td>

                <td className="px-6 py-4">
                  <TrainingStatusBadge status={training.status} />
                </td>

                <td className="px-6 py-4">
                  <div className="flex justify-end gap-2">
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
                    <Link
                      to={routes.previewTrainingFor(training.id)}
                      title="Preview"
                      className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>

                    {canUpdate && (
                      <Link
                        to={routes.editTrainingFor(training.id)}
                        title="Edit"
                        className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-[#5b913f]"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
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