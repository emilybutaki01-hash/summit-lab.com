import { SERVICE_OPTIONS } from "../constants"

export const FIELD_LIMITS = {
  fullName: 140,
  organisation: 180,
  email: 180,
  phone: 50,
  subject: 220,
  messageMin: 10,
  message: 5000,
} as const

export interface ContactFormValues {
  fullName: string
  organisation: string
  email: string
  phone: string
  service: string
  subject: string
  message: string
  website: string
}

export type ContactFieldName = Exclude<keyof ContactFormValues, "website">
export type FieldErrors = Partial<Record<ContactFieldName, string>>

export const FIELD_ORDER: ReadonlyArray<ContactFieldName> = [
  "fullName",
  "organisation",
  "email",
  "phone",
  "service",
  "subject",
  "message",
]

export const INITIAL_VALUES: ContactFormValues = {
  fullName: "",
  organisation: "",
  email: "",
  phone: "",
  service: "",
  subject: "",
  message: "",
  website: "",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[0-9()\-\s]{7,20}$/
const serviceOptions: ReadonlySet<string> = new Set(SERVICE_OPTIONS)

export function validateField(name: ContactFieldName, values: ContactFormValues): string | undefined {
  const value = values[name].trim()

  switch (name) {
    case "fullName":
      if (!value) return "Enter your full name."
      if (value.length > FIELD_LIMITS.fullName) return `Use ${FIELD_LIMITS.fullName} characters or fewer.`
      return undefined
    case "organisation":
      if (value.length > FIELD_LIMITS.organisation) return `Use ${FIELD_LIMITS.organisation} characters or fewer.`
      return undefined
    case "email":
      if (!value) return "Enter your email address."
      if (value.length > FIELD_LIMITS.email || !EMAIL_PATTERN.test(value)) {
        return "Enter a valid email address, for example name@company.com."
      }
      return undefined
    case "phone":
      if (value && !PHONE_PATTERN.test(value)) {
        return "Enter a valid phone number using digits, spaces, + or dashes (7 to 20 characters)."
      }
      return undefined
    case "service":
      if (!value) return "Select the service you are interested in."
      if (!serviceOptions.has(value)) return "Select a service from the list."
      return undefined
    case "subject":
      if (!value) return "Enter a subject for your enquiry."
      if (value.length > FIELD_LIMITS.subject) return `Use ${FIELD_LIMITS.subject} characters or fewer.`
      return undefined
    case "message":
      if (!value) return "Tell us about your requirements."
      if (value.length < FIELD_LIMITS.messageMin) {
        return `Add a little more detail (at least ${FIELD_LIMITS.messageMin} characters).`
      }
      if (value.length > FIELD_LIMITS.message) return `Use ${FIELD_LIMITS.message} characters or fewer.`
      return undefined
  }
}

export function validateForm(values: ContactFormValues): FieldErrors {
  const errors: FieldErrors = {}
  for (const name of FIELD_ORDER) {
    const message = validateField(name, values)
    if (message) errors[name] = message
  }
  return errors
}
