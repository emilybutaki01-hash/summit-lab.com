import type { TrainingFormValues } from "../types";

export type TrainingFormErrors = Partial<
  Record<keyof TrainingFormValues, string>
>;

export function validateTraining(values: TrainingFormValues): TrainingFormErrors {
  const errors: TrainingFormErrors = {};

  if (!values.title.trim()) errors.title = "Training title is required.";
  if (!values.description.trim()) errors.description = "Training description is required.";
  if (!Number.isInteger(values.durationHours) || values.durationHours < 1) {
    errors.durationHours = "Duration must be at least one hour.";
  }
  if (values.fee !== null && (!Number.isFinite(values.fee) || values.fee < 0)) {
    errors.fee = "Fee must be zero or more.";
  }

  return errors;
}
