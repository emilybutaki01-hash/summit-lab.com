import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";

import { trainingsService } from "@/features/trainings/api/trainings-service";
import type { Training } from "@/features/trainings/types";
import TrainingStatusBadge from "@/features/trainings/components/TrainingStatusBadge";
import { routes } from "@/config/routes.config";
import { Button } from "@/shared/components/ui/button";
import { usePermissions } from "@/features/auth/hooks/use-permissions";
import { PERMISSIONS } from "@/config/permissions.config";

export default function TrainingPreviewPage() {
  const { trainingId } = useParams();
  const { hasPermission } = usePermissions();
  const canUpdate = hasPermission(PERMISSIONS.TRAINING_UPDATE);
  const [training, setTraining] = useState<Training | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!trainingId) {
      setLoading(false);
      setError("Training ID is missing.");
      return;
    }

    let active = true;
    trainingsService
      .get(trainingId)
      .then((record) => active && setTraining(record))
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load the training programme.");
        }
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [trainingId]);

  if (loading) return <p className="p-8 text-gray-500">Loading preview...</p>;
  if (error) return <p role="alert" className="p-8 text-red-600">{error}</p>;
  if (!training) return <p className="p-8 text-gray-500">Training not found.</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={routes.adminTrainings}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Trainings
        </Link>
        {canUpdate && (
          <Button render={<Link to={routes.editTrainingFor(training.id)} />}>
            <Pencil className="size-4" />
            Edit training
          </Button>
        )}
      </div>

      <article className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-10">
        <TrainingStatusBadge status={training.status} />
        {training.categoryName && (
          <p className="text-sm font-semibold uppercase tracking-wide text-[#5b913f]">
            {training.categoryName}
          </p>
        )}
        <h1 className="page-title text-gray-900">{training.title}</h1>
        {training.shortDescription && (
          <p className="text-lg leading-8 text-gray-600">{training.shortDescription}</p>
        )}

        <dl className="grid gap-4 rounded-xl bg-gray-50 p-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase text-gray-500">Duration</dt>
            <dd className="mt-2 text-sm font-medium text-gray-900">{training.durationHours} hours</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-gray-500">Delivery</dt>
            <dd className="mt-2 text-sm font-medium text-gray-900">{training.defaultDeliveryMode}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-gray-500">Fee</dt>
            <dd className="mt-2 text-sm font-medium text-gray-900">
              {training.fee === null ? "Contact us" : training.fee.toLocaleString()}
            </dd>
          </div>
        </dl>

        <section>
          <h2 className="text-xl font-bold text-gray-900">About this training</h2>
          <p className="mt-4 whitespace-pre-wrap leading-8 text-gray-600">{training.description}</p>
        </section>
        {training.objectives && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Objectives</h2>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-600">{training.objectives}</p>
          </section>
        )}
        {training.learningOutcomes && (
          <section>
            <h2 className="text-xl font-bold text-gray-900">Learning outcomes</h2>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-600">{training.learningOutcomes}</p>
          </section>
        )}
        {training.certificateAwarded && (
          <p className="text-sm font-medium text-gray-700">A certificate is awarded on completion.</p>
        )}
      </article>
    </div>
  );
}
