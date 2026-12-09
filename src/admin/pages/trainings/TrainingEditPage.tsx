import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import TrainingForm from "@/features/trainings/components/TrainingForm";
import { trainingsService } from "@/features/trainings/api/trainings-service";

import type {
  Training,
  TrainingFormValues,
} from "@/features/trainings/types";
import { routes } from "@/config/routes.config";

export default function TrainingEditPage() {
  const { trainingId } = useParams();
  const navigate = useNavigate();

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
      .then((record) => {
        if (active) setTraining(record);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load the training programme.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [trainingId]);

  async function handleUpdate(values: TrainingFormValues) {
    if (!trainingId) return;

    await trainingsService.update(trainingId, values);

    navigate(routes.adminTrainings);
  }

  if (loading) {
    return <p className="p-8 text-gray-500">Loading training...</p>;
  }

  if (error) {
    return <p role="alert" className="p-8 text-red-600">{error}</p>;
  }

  if (!training) {
    return <p className="p-8 text-gray-500">Training not found.</p>;
  }

  return (
    <TrainingForm
      initialValues={{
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
        status: training.status,
      }}
      onSubmit={handleUpdate}
      submitLabel="Save changes"
    />
  );
}