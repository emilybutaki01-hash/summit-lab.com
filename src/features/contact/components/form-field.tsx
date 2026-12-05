import type { ReactNode } from "react"
import { AlertCircle } from "lucide-react"

interface ControlProps {
  id: string
  "aria-invalid": boolean
  "aria-describedby"?: string
  "aria-required"?: boolean
}

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: (control: ControlProps) => ReactNode
}

export function FormField({ id, label, required, error, hint, children }: FormFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#0f4a30]">
        {label}
        {required && <span aria-hidden="true" className="ml-1 text-[#b42318]">*</span>}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
        "aria-required": required || undefined,
      })}
      {hint && <p id={hintId} className="mt-1.5 text-xs text-[#123524]/70">{hint}</p>}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-[#b42318]">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
