import { useCallback, useRef, useState, type FormEvent } from "react"
import { contactService } from "@/features/contact/api/contact-service"
import { isApiError } from "@/services/api/errors"
import {
  FIELD_ORDER,
  INITIAL_VALUES,
  validateField,
  validateForm,
  type ContactFieldName,
  type ContactFormValues,
  type FieldErrors,
} from "../lib/validation"

export type SubmissionState =
  | { status: "idle" | "submitting" }
  | { status: "success"; referenceCode: string }
  | { status: "error"; message: string }

const GENERIC_ERROR = "Your enquiry could not be sent. Check your connection and try again."
const RATE_LIMIT_ERROR = "You have sent several enquiries recently. Please wait a while before trying again."
const SERVER_FIELD_NAMES: Record<string, ContactFieldName> = {
  fullName: "fullName",
  organizationName: "organisation",
  email: "email",
  phone: "phone",
  subject: "subject",
  message: "message",
  serviceArea: "service",
}

function serverFieldErrors(cause: unknown): FieldErrors {
  if (!isApiError(cause)) return {}

  const mapped: FieldErrors = {}
  for (const [serverName, message] of Object.entries(cause.fieldErrors)) {
    const field = SERVER_FIELD_NAMES[serverName]
    if (field && message) mapped[field] = message
  }
  return mapped
}

function toMessage(cause: unknown): string {
  if (isApiError(cause) && cause.status === 429) return RATE_LIMIT_ERROR
  if (isApiError(cause) && cause.message) return cause.message
  if (cause instanceof Error && cause.message) return cause.message
  return GENERIC_ERROR
}

export function useEnquiryForm(initialValues: Partial<ContactFormValues> = {}) {
  const [values, setValues] = useState<ContactFormValues>(() => ({
    ...INITIAL_VALUES,
    ...initialValues,
  }))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [touched, setTouched] = useState<Partial<Record<ContactFieldName, boolean>>>({})
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" })
  const formRef = useRef<HTMLFormElement>(null)
  const inFlight = useRef(false)

  const setValue = useCallback(
    (field: keyof ContactFormValues, value: string) => {
      const next = { ...values, [field]: value }
      setValues(next)

      if (field !== "website" && (touched[field] || errors[field])) {
        setErrors((current) => ({ ...current, [field]: validateField(field, next) }))
      }
      if (submission.status === "error") setSubmission({ status: "idle" })
    },
    [values, touched, errors, submission.status],
  )

  const handleBlur = useCallback(
    (field: ContactFieldName) => {
      setTouched((current) => ({ ...current, [field]: true }))
      setErrors((current) => ({ ...current, [field]: validateField(field, values) }))
    },
    [values],
  )

  const focusField = useCallback((field: ContactFieldName) => {
    formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
  }, [])

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (inFlight.current) return

      const nextErrors = validateForm(values)
      setErrors(nextErrors)
      setTouched(Object.fromEntries(FIELD_ORDER.map((field) => [field, true])))

      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
      if (firstInvalid) {
        focusField(firstInvalid)
        return
      }

      inFlight.current = true
      setSubmission({ status: "submitting" })

      const payload = {
        fullName: values.fullName.trim(),
        organizationName: values.organisation.trim() || undefined,
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        subject: values.subject.trim(),
        message: values.message.trim(),
        serviceArea: values.service || undefined,
      }

      try {
        const result = await contactService.submitInquiry(payload)
        setValues(INITIAL_VALUES)
        setErrors({})
        setTouched({})
        setSubmission({ status: "success", referenceCode: result.referenceCode })
      } catch (cause) {
        const fromServer = serverFieldErrors(cause)
        if (Object.keys(fromServer).length > 0) setErrors(fromServer)
        setSubmission({ status: "error", message: toMessage(cause) })
      } finally {
        inFlight.current = false
      }
    },
    [values, focusField],
  )

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES)
    setErrors({})
    setTouched({})
    setSubmission({ status: "idle" })
  }, [])

  return { formRef, values, errors, submission, setValue, handleBlur, handleSubmit, reset }
}
