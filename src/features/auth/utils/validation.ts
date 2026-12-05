import type { ChangePasswordRequest, LoginRequest } from "../types"

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateLogin(values: LoginRequest): FieldErrors<LoginRequest> {
  const errors: FieldErrors<LoginRequest> = {}
  const identifier = values.identifier.trim()
  if (!identifier) errors.identifier = "Enter your username or email."
  else if (identifier.includes("@") && !EMAIL_PATTERN.test(identifier)) errors.identifier = "Enter a valid email address."
  else if (identifier.length < 3) errors.identifier = "Username must be at least 3 characters."

  if (!values.password) errors.password = "Enter your password."
  else if (values.password.length > 128) errors.password = "Password must be 128 characters or fewer."
  return errors
}

export interface PolicyRule {
  id: string
  label: string
  test: (values: ChangePasswordRequest) => boolean
}

export const PASSWORD_RULES: PolicyRule[] = [
  { id: "length", label: "12 to 128 characters", test: (v) => v.newPassword.length >= 12 && v.newPassword.length <= 128 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v.newPassword) },
  { id: "lower", label: "One lowercase letter", test: (v) => /[a-z]/.test(v.newPassword) },
  { id: "digit", label: "One number", test: (v) => /\d/.test(v.newPassword) },
  { id: "special", label: "One special character", test: (v) => /[^A-Za-z0-9\s]/.test(v.newPassword) },
  {
    id: "different",
    label: "Different from current password",
    test: (v) => v.newPassword.length > 0 && v.newPassword !== v.currentPassword,
  },
]

export function passwordScore(values: ChangePasswordRequest) {
  return PASSWORD_RULES.filter((rule) => rule.test(values)).length
}

export function validateChangePassword(values: ChangePasswordRequest): FieldErrors<ChangePasswordRequest> {
  const errors: FieldErrors<ChangePasswordRequest> = {}
  if (!values.currentPassword) errors.currentPassword = "Enter your current password."
  if (!values.newPassword) errors.newPassword = "Enter a new password."
  else if (PASSWORD_RULES.some((rule) => !rule.test(values))) errors.newPassword = "Password doesn't meet every requirement."
  if (!values.confirmPassword) errors.confirmPassword = "Confirm your new password."
  else if (values.confirmPassword !== values.newPassword) errors.confirmPassword = "Passwords don't match."
  return errors
}
