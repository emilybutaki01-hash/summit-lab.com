import { useRef, useState } from "react";
import {
  ImagePlus,
  Upload,
  X,
} from "lucide-react";

import type { TrainingImageSelection } from "../types";

interface TrainingImageUploadProps {
  value: TrainingImageSelection | null;
  onChange: (image: TrainingImageSelection | null) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function TrainingImageUpload({
  value,
  onChange,
  disabled = false,
}: TrainingImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState("");

  function handleFile(file?: File) {
    if (!file) return;

    setError("");

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Choose a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    if (value?.file && value.url.startsWith("blob:")) {
      URL.revokeObjectURL(value.url);
    }

    const previewUrl = URL.createObjectURL(file);

    onChange({
      file,
      url: previewUrl,
      name: file.name,
    });
  }

  function removeImage() {
    if (value?.file && value.url.startsWith("blob:")) {
      URL.revokeObjectURL(value.url);
    }

    onChange(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    setError("");
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-800">
        Training image
      </label>

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          <img
            src={value.url}
            alt="Training preview"
            className="h-64 w-full object-cover"
          />

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/60 p-3 text-white">
            <span className="max-w-[70%] truncate text-sm">
              {value.name}
            </span>

            <button
              type="button"
              disabled={disabled}
              onClick={removeImage}
              className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFile(event.dataTransfer.files[0]);
          }}
          className="flex min-h-64 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center transition hover:border-[#5b913f] hover:bg-[#f4f8f0] disabled:opacity-50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f2e1] text-[#5b913f]">
            <ImagePlus className="h-7 w-7" />
          </div>

          <span className="font-semibold text-gray-900">
            Upload training image
          </span>

          <span className="mt-2 text-sm text-gray-500">
            Click to browse or drag an image here
          </span>

          <span className="mt-2 text-xs text-gray-400">
            JPEG, PNG or WebP · Maximum 5 MB
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      {value && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5b913f] hover:text-[#477630] disabled:opacity-50"
        >
          <Upload className="h-4 w-4" />
          Replace image
        </button>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}