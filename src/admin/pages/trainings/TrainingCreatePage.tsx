import { useNavigate } from "react-router-dom";

import TrainingForm from "@/features/trainings/components/TrainingForm";
import { trainingsService } from "@/features/trainings/api/trainings-service";

import type { TrainingFormValues } from "@/features/trainings/types";
import { routes } from "@/config/routes.config";

export default function TrainingCreatePage() {
  const navigate = useNavigate();

  async function handleCreate(values: TrainingFormValues) {
    await trainingsService.create(values);

    navigate(routes.adminTrainings);
  }

  return (
    <TrainingForm
      onSubmit={handleCreate}
      submitLabel="Create training"
    />
  );
}