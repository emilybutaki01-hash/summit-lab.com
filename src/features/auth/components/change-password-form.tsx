import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { routes } from "@/config/routes.config"
import { AlertCircle, ArrowLeft, Check, KeyRound, X } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"
import { Button } from "@/shared/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/shared/components/forms/field"
import { Progress } from "@/shared/components/ui/progress"
import { Spinner } from "@/shared/components/ui/spinner"
import { isApiError } from "@/services/api/errors"
import { cn } from "@/shared/utils/utils"
import { authService } from "../api/auth-service"
import { useAuth } from "../context/auth-provider"
import type { ChangePasswordRequest } from "../types"
import { describeChangePasswordError, type FriendlyError } from "../utils/error-messages"
import { PASSWORD_RULES, passwordScore, validateChangePassword } from "../utils/validation"
import { PasswordInput } from "./password-input"

const STRENGTH_LABELS = ["Very weak", "Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"]

const FIELDS: Array<{ name: keyof ChangePasswordRequest; label: string; autoComplete: string; placeholder: string }> = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password", placeholder: "Enter current password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password", placeholder: "Create a strong password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password", placeholder: "Re-enter new password" },
]

export function ChangePasswordForm() {
  const { user, endSession } = useAuth()
  const submissionLock = useRef(false)
  const [values, setValues] = useState<ChangePasswordRequest>({ currentPassword: "", newPassword: "", confirmPassword: "" })
  const [touched, setTouched] = useState<Partial<Record<keyof ChangePasswordRequest, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<FriendlyError | null>(null)
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof ChangePasswordRequest, string>>>({})

  const errors = validateChangePassword(values)
  const score = passwordScore(values)
  const fieldError = (field: keyof ChangePasswordRequest) =>
    serverErrors[field] ?? (((touched[field] || submitted) && errors[field]) || undefined)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submissionLock.current) return
    setSubmitted(true)
    setFormError(null)
    setServerErrors({})
    if (Object.keys(errors).length > 0) return

    submissionLock.current = true
    setSubmitting(true)
    try {
      await authService.changePassword(values)
      endSession("password_changed")
    } catch (error) {
      setFormError(describeChangePasswordError(error))
      if (isApiError(error)) setServerErrors(error.fieldErrors as Partial<Record<keyof ChangePasswordRequest, string>>)
      submissionLock.current = false
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {user?.mustChangePassword && !formError && (
        <Alert>
          <KeyRound />
          <AlertTitle>Password update required</AlertTitle>
          <AlertDescription>Your administrator requires you to set a new password before continuing.</AlertDescription>
        </Alert>
      )}
      {formError && (
        <Alert variant="destructive" aria-live="assertive">
          <AlertCircle />
          <AlertTitle>{formError.title}</AlertTitle>
          <AlertDescription>{formError.description}</AlertDescription>
        </Alert>
      )}

      <FieldGroup>
        {FIELDS.map((field) => {
          const error = fieldError(field.name)
          return (
            <Field key={field.name} data-invalid={Boolean(error)}>
              <FieldLabel htmlFor={field.name}>{field.label}</FieldLabel>
              <PasswordInput
                id={field.name}
                name={field.name}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={values[field.name]}
                disabled={submitting}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${field.name}-error` : field.name === "newPassword" ? "password-policy" : undefined}
                onChange={(event) => {
                  const value = event.target.value
                  setValues((previous) => ({ ...previous, [field.name]: value }))
                  setServerErrors((previous) => ({ ...previous, [field.name]: undefined }))
                }}
                onBlur={() => setTouched((previous) => ({ ...previous, [field.name]: true }))}
              />
              {error && <FieldError id={`${field.name}-error`}>{error}</FieldError>}

              {field.name === "newPassword" && (
                <div id="password-policy" className="flex flex-col gap-3 rounded-xl bg-muted/60 p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <FieldDescription>Password strength</FieldDescription>
                    <span className="text-xs font-medium tabular-nums text-foreground">
                      {values.newPassword ? STRENGTH_LABELS[score] : "Not set"}
                    </span>
                  </div>
                  <Progress value={(score / PASSWORD_RULES.length) * 100} aria-label="Password strength" />
                  <ul className="grid gap-1.5 sm:grid-cols-2">
                    {PASSWORD_RULES.map((rule) => {
                      const met = rule.test(values)
                      return (
                        <li
                          key={rule.id}
                          className={cn(
                            "flex items-center gap-1.5 text-xs transition-colors",
                            met ? "text-primary" : "text-muted-foreground",
                          )}
                        >
                          {met ? <Check aria-hidden="true" className="size-3.5" /> : <X aria-hidden="true" className="size-3.5" />}
                          <span>
                            {rule.label}
                            <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </Field>
          )
        })}
      </FieldGroup>

      <div className="flex flex-col gap-3">
        <Button type="submit" size="lg" className="h-11 w-full" disabled={submitting}>
          {submitting ? <Spinner data-icon="inline-start" /> : <KeyRound data-icon="inline-start" />}
          {submitting ? "Updating password" : "Update password"}
        </Button>
        {!user?.mustChangePassword && (
          <Button variant="ghost" className="w-full" render={<Link to={routes.dashboard} />} nativeButton={false}>
            <ArrowLeft data-icon="inline-start" />
            Back to dashboard
          </Button>
        )}
      </div>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Changing your password signs you out of every device.
      </p>
    </form>
  )
}
