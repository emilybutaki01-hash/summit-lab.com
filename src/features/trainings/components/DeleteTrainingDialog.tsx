import { AlertTriangle, Loader2 } from "lucide-react";

interface DeleteTrainingDialogProps {
  trainingTitle: string;
  open: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

export default function DeleteTrainingDialog({
  trainingTitle,
  open,
  loading = false,
  onCancel,
  onConfirm,
}: DeleteTrainingDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-training-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h2
          id="delete-training-title"
          className="mt-5 text-xl font-bold text-gray-900"
        >
          Delete training?
        </h2>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          You are about to delete{" "}
          <span className="font-semibold text-gray-900">
            {trainingTitle}
          </span>
          . This action cannot be undone.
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
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete training
          </button>
        </div>
      </div>
    </div>
  );
}