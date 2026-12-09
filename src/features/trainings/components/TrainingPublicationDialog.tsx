import { EyeOff, Loader2, Megaphone } from "lucide-react";

import type { Training } from "../types";

interface TrainingPublicationDialogProps {
  training: Training | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<boolean>;
}

export default function TrainingPublicationDialog({
  training,
  loading,
  onCancel,
  onConfirm,
}: TrainingPublicationDialogProps) {
  if (!training) return null;

  const isPublishing = training.status === "DRAFT";
  const action = isPublishing ? "Publish" : "Unpublish";

  async function confirm() {
    if (await onConfirm()) onCancel();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="training-publication-title"
      aria-describedby="training-publication-description"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${isPublishing ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
          {isPublishing ? <Megaphone className="h-6 w-6" /> : <EyeOff className="h-6 w-6" />}
        </div>

        <h2 id="training-publication-title" className="mt-5 text-xl font-bold text-gray-900">
          {action} training?
        </h2>

        <p id="training-publication-description" className="mt-3 text-sm leading-6 text-gray-600">
          {isPublishing
            ? "This programme will become visible on the public website: "
            : "This programme will be removed from the public website: "}
          <span className="font-semibold text-gray-900">{training.title}</span>
          {isPublishing ? "." : ". It will remain available as a draft."}
        </p>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void confirm()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#5b913f] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#477630] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? `${action}ing...` : action}
          </button>
        </div>
      </div>
    </div>
  );
}
