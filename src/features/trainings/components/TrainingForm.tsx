import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Link } from "react-router-dom";
import type { TrainingFormValues, TrainingStatus } from "../types";
import { validateTraining, type TrainingFormErrors } from "../utils/training-validation";
import { routes } from "@/config/routes.config";

interface TrainingFormProps {
  initialValues?: TrainingFormValues;
  onSubmit: (values: TrainingFormValues) => Promise<void>;
  submitLabel?: string;
}

const defaultValues: TrainingFormValues = {
  title: "",
  shortDescription: "",
  description: "",
  objectives: "",
  learningOutcomes: "",
  defaultDeliveryMode: "HYBRID",
  durationHours: 8,
  fee: null,
  certificateAwarded: true,
  featured: false,
  status: "DRAFT",
};

export default function TrainingForm({
  initialValues = defaultValues,
  onSubmit,
  submitLabel = "Save training",
}: TrainingFormProps) {
  const [values, setValues] = useState<TrainingFormValues>(initialValues);
  const [errors, setErrors] = useState<TrainingFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function updateField<K extends keyof TrainingFormValues>(
    field: K,
    value: TrainingFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateTraining(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to save the training programme.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function inputClass(hasError = false) {
    return [
      "mt-2 w-full rounded-lg border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition",
      hasError
        ? "border-red-500 focus:ring-2 focus:ring-red-100"
        : "border-gray-300 focus:border-[#5b913f] focus:ring-2 focus:ring-[#e8f2e1]",
    ].join(" ");
  }

  function errorMessage(field: keyof TrainingFormValues) {
    return errors[field] ? (
      <p className="mt-1 text-sm text-red-600">{errors[field]}</p>
    ) : null;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to={routes.adminTrainings}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Trainings
          </Link>
          <h1 className="page-title mt-4 text-gray-900">Training programme</h1>
          <p className="mt-2 text-sm text-gray-500">
            Describe the programme and its delivery details.
          </p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#5b913f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#477630] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>

      {submitError && <p role="alert" className="text-sm text-red-600">{submitError}</p>}

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">Programme information</h2>
            <div className="mt-6 space-y-5">
              <label className="block text-sm font-medium text-gray-700">
                Training title *
                <input
                  value={values.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  className={inputClass(!!errors.title)}
                  placeholder="Enter training title"
                  maxLength={200}
                />
                {errorMessage("title")}
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Summary
                <textarea
                  value={values.shortDescription}
                  onChange={(event) => updateField("shortDescription", event.target.value)}
                  rows={3}
                  className={inputClass(!!errors.shortDescription)}
                  placeholder="A brief introduction to the programme"
                  maxLength={600}
                />
                {errorMessage("shortDescription")}
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Full description *
                <textarea
                  value={values.description}
                  onChange={(event) => updateField("description", event.target.value)}
                  rows={7}
                  className={inputClass(!!errors.description)}
                  placeholder="Describe the training programme..."
                />
                {errorMessage("description")}
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Objectives
                <textarea
                  value={values.objectives}
                  onChange={(event) => updateField("objectives", event.target.value)}
                  rows={4}
                  className={inputClass()}
                />
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Learning outcomes
                <textarea
                  value={values.learningOutcomes}
                  onChange={(event) => updateField("learningOutcomes", event.target.value)}
                  rows={4}
                  className={inputClass()}
                />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">Delivery details</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-700">
                Delivery mode
                <select
                  value={values.defaultDeliveryMode}
                  onChange={(event) =>
                    updateField(
                      "defaultDeliveryMode",
                      event.target.value as TrainingFormValues["defaultDeliveryMode"],
                    )
                  }
                  className={inputClass()}
                >
                  <option value="ONLINE">Online</option>
                  <option value="PHYSICAL">In person</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Duration (hours) *
                <input
                  type="number"
                  min={1}
                  value={values.durationHours}
                  onChange={(event) => updateField("durationHours", Number(event.target.value))}
                  className={inputClass(!!errors.durationHours)}
                />
                {errorMessage("durationHours")}
              </label>

              <label className="block text-sm font-medium text-gray-700">
                Fee
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={values.fee ?? ""}
                  onChange={(event) =>
                    updateField("fee", event.target.value === "" ? null : Number(event.target.value))
                  }
                  className={inputClass(!!errors.fee)}
                />
                {errorMessage("fee")}
              </label>
            </div>
          </section>
        </div>

        <aside className="space-y-8">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900">Publication</h2>
            <label className="mt-5 block text-sm font-medium text-gray-700">
              Status
              <select
                value={values.status}
                onChange={(event) => updateField("status", event.target.value as TrainingStatus)}
                className={inputClass()}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </label>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              Only published training programmes appear on the public website.
            </p>
          </section>

          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={values.certificateAwarded}
                onChange={(event) => updateField("certificateAwarded", event.target.checked)}
              />
              Certificate awarded
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(event) => updateField("featured", event.target.checked)}
              />
              Featured programme
            </label>
          </section>
        </aside>
      </div>
    </form>
  );
}
