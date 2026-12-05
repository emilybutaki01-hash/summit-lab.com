import { useState, type ChangeEvent, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "motion/react"
import { AlertCircle, ArrowRight, Info, ShieldCheck, UserRound } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/ui/alert"
import { Button } from "@/shared/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/shared/components/forms/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/shared/components/forms/input-group"
import { Spinner } from "@/shared/components/ui/spinner"
import { routes } from "@/config/routes.config"
import { useAuth } from "../context/auth-provider"
import type { LoginRequest, SignOutReason } from "../types"
import { describeLoginError, SIGN_OUT_NOTICES, type FriendlyError } from "../utils/error-messages"
import { validateLogin } from "../utils/validation"
import { PasswordInput } from "./password-input"

export function LoginForm({ reason }: { reason?: SignOutReason }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState<LoginRequest>({ identifier: "", password: "" })
  const [touched, setTouched] = useState<Partial<Record<keyof LoginRequest, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<FriendlyError | null>(null)
  const [attempt, setAttempt] = useState(0)

  const errors = validateLogin(values)
  const visibleError = (field: keyof LoginRequest) =>
    ((touched[field] || submitted) && errors[field]) || undefined
  const notice = !formError && reason ? SIGN_OUT_NOTICES[reason] : null

  function update(field: keyof LoginRequest) {
    return (event: ChangeEvent<HTMLInputElement>) =>
      setValues((previous) => ({ ...previous, [field]: event.target.value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const profile = await login(values.identifier.trim(), values.password)
      navigate(profile.mustChangePassword ? routes.changePassword : routes.dashboard, {
        replace: true,
      })
    } catch (error) {
      setFormError(describeLoginError(error))
      setValues((previous) => ({ ...previous, password: "" }))
      setTouched((previous) => ({ ...previous, password: false }))
      setSubmitted(false)
      setAttempt((count) => count + 1)
      setSubmitting(false)
    }
  }

  return (
    <motion.form
      key={attempt}
      onSubmit={handleSubmit}
      noValidate
      animate={attempt > 0 ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-6"
    >
      {formError ? (
        <Alert variant="destructive" aria-live="assertive">
          <AlertCircle />
          <AlertTitle>{formError.title}</AlertTitle>
          <AlertDescription>{formError.description}</AlertDescription>
        </Alert>
      ) : notice ? (
        <Alert aria-live="polite">
          <Info />
          <AlertTitle>{notice.title}</AlertTitle>
          <AlertDescription>{notice.description}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={Boolean(visibleError("identifier"))}>
          <FieldLabel htmlFor="identifier">Username or email</FieldLabel>
          <InputGroup className="h-11 focus-within:border-[#168447]">
            <InputGroupAddon>
              <UserRound aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id="identifier"
              name="identifier"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Username or email"
              value={values.identifier}
              onChange={update("identifier")}
              onBlur={() => setTouched((previous) => ({ ...previous, identifier: true }))}
              aria-invalid={Boolean(visibleError("identifier"))}
              aria-describedby={visibleError("identifier") ? "identifier-error" : undefined}
              disabled={submitting}
            />
          </InputGroup>
          {visibleError("identifier") && (
            <FieldError id="identifier-error">{visibleError("identifier")}</FieldError>
          )}
        </Field>

        <Field data-invalid={Boolean(visibleError("password"))}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordField
            value={values.password}
            onChange={update("password")}
            onBlur={() => setTouched((previous) => ({ ...previous, password: true }))}
            error={visibleError("password")}
            disabled={submitting}
          />
          {visibleError("password") && (
            <FieldError id="password-error">{visibleError("password")}</FieldError>
          )}
        </Field>
      </FieldGroup>

      <Button
        type="submit"
        size="lg"
        className="h-11 w-full bg-[#A5CE39] font-semibold text-[#101714] hover:bg-[#b8e04a]"
        disabled={submitting}
      >
        {submitting ? <Spinner data-icon="inline-start" /> : null}
        {submitting ? "Signing in" : "Sign in"}
        {!submitting && <ArrowRight data-icon="inline-end" />}
      </Button>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-[#52665A]">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#168447]" />
        <span>
          Accounts are provisioned by your administrator. Forgot your password? Contact a Super
          Admin to reset access.
        </span>
      </p>
    </motion.form>
  )
}

function PasswordField({
  error,
  ...props
}: {
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onBlur: () => void
  error?: string
  disabled?: boolean
}) {
  return (
    <PasswordInput
      id="password"
      name="password"
      autoComplete="current-password"
      placeholder="Enter your password"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? "password-error" : undefined}
      {...props}
    />
  )
}
