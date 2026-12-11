import { useEffect, useId, useRef } from "react"
import { CheckCircle2, Info, Send } from "lucide-react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/forms/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { SERVICE_OPTIONS } from "../constants"
import { useEnquiryForm } from "../hooks/use-enquiry-form"
import { FIELD_LIMITS } from "../lib/validation"
import type { ContactFormValues } from "../lib/validation"
import { FormField } from "./form-field"

const BASE_CONTROL =
  "mt-2 w-full rounded-md border bg-white text-[#123524] placeholder:text-[#123524]/45 focus-visible:ring-[3px]"
const VALID_CONTROL = "border-[#0f4a30]/25 focus-visible:border-[#0f4a30] focus-visible:ring-[#0f4a30]/30"
const INVALID_CONTROL = "border-[#b42318] focus-visible:border-[#b42318] focus-visible:ring-[#b42318]/30"

function controlClass(invalid: boolean, extra = "") {
  return `${BASE_CONTROL} ${invalid ? INVALID_CONTROL : VALID_CONTROL} ${extra}`.trim()
}

export function EnquiryForm({ initialValues }: { initialValues?: Partial<ContactFormValues> }) {
  const uid = useId()
  const { formRef, values, errors, submission, setValue, handleBlur, handleSubmit, reset } = useEnquiryForm(initialValues)
  const successRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const submitting = submission.status === "submitting"
  const id = (name: string) => `${uid}-${name}`

  useEffect(() => {
    if (submission.status === "success") successRef.current?.focus()
    if (submission.status === "error") errorRef.current?.focus()
  }, [submission.status])

  return (
    <div className="border border-[#DDE2DD] bg-white p-6 sm:p-8 lg:p-10">
      <h2 id={id("title")} className="section-title font-sans font-light uppercase text-[#0f4a30]">Enquiry form</h2>

      {submission.status === "success" ? (
        <div
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="mt-6 rounded-2xl border border-[#0f4a30]/30 bg-[#d3ead8] p-6 text-[#0f4a30] outline-none"
        >
          <div className="flex gap-3">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-6 shrink-0" />
            <div>
              <p className="text-lg font-semibold">Thank you. We have received your enquiry.</p>
              <p className="mt-2 text-sm leading-relaxed">
                Your reference is <strong className="font-mono text-base">{submission.referenceCode}</strong>. Quote it
                in any follow-up so we can find your request quickly.
              </p>
              <Button type="button" variant="outline" onClick={reset} className="mt-5 rounded-md border-[#0f4a30]/40 text-[#0f4a30]">
                Send another enquiry
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-[#123524]/75">
            Fields marked <span aria-hidden="true" className="text-[#b42318]">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>

          {submission.status === "error" && (
            <div
              ref={errorRef}
              tabIndex={-1}
              role="alert"
              className="mt-5 rounded-xl border border-[#b42318]/30 bg-[#fef3f2] p-4 text-sm font-medium text-[#b42318] outline-none"
            >
              {submission.message}
            </div>
          )}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby={id("title")}
            aria-busy={submitting}
            className="mt-7 space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id={id("fullName")} label="Full name" required error={errors.fullName}>
                {(a11y) => (
                  <Input
                    {...a11y}
                    name="fullName"
                    autoComplete="name"
                    maxLength={FIELD_LIMITS.fullName}
                    placeholder="Your full name"
                    value={values.fullName}
                    onChange={(event) => setValue("fullName", event.target.value)}
                    onBlur={() => handleBlur("fullName")}
                    className={controlClass(Boolean(errors.fullName), "h-11")}
                  />
                )}
              </FormField>
              <FormField id={id("organisation")} label="Organisation" error={errors.organisation}>
                {(a11y) => (
                  <Input
                    {...a11y}
                    name="organisation"
                    autoComplete="organization"
                    maxLength={FIELD_LIMITS.organisation}
                    placeholder="Your organisation"
                    value={values.organisation}
                    onChange={(event) => setValue("organisation", event.target.value)}
                    onBlur={() => handleBlur("organisation")}
                    className={controlClass(Boolean(errors.organisation), "h-11")}
                  />
                )}
              </FormField>
              <FormField id={id("email")} label="Email address" required error={errors.email}>
                {(a11y) => (
                  <Input
                    {...a11y}
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={FIELD_LIMITS.email}
                    placeholder="name@company.com"
                    value={values.email}
                    onChange={(event) => setValue("email", event.target.value)}
                    onBlur={() => handleBlur("email")}
                    className={controlClass(Boolean(errors.email), "h-11")}
                  />
                )}
              </FormField>
              <FormField id={id("phone")} label="Phone number" error={errors.phone}>
                {(a11y) => (
                  <Input
                    {...a11y}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={FIELD_LIMITS.phone}
                    placeholder="0700 000 000"
                    value={values.phone}
                    onChange={(event) => setValue("phone", event.target.value)}
                    onBlur={() => handleBlur("phone")}
                    className={controlClass(Boolean(errors.phone), "h-11")}
                  />
                )}
              </FormField>
            </div>

            <FormField id={id("service")} label="Service of interest" required error={errors.service}>
              {(a11y) => (
                <select
                  {...a11y}
                  name="service"
                  value={values.service}
                  onChange={(event) => setValue("service", event.target.value)}
                  onBlur={() => handleBlur("service")}
                  className={controlClass(Boolean(errors.service), "h-11 px-3 text-sm outline-none")}
                >
                  <option value="">Select a service</option>
                  {SERVICE_OPTIONS.map((service) => <option key={service} value={service}>{service}</option>)}
                </select>
              )}
            </FormField>

            <FormField id={id("subject")} label="Subject" required error={errors.subject}>
              {(a11y) => (
                <Input
                  {...a11y}
                  name="subject"
                  maxLength={FIELD_LIMITS.subject}
                  placeholder="What is your enquiry about?"
                  value={values.subject}
                  onChange={(event) => setValue("subject", event.target.value)}
                  onBlur={() => handleBlur("subject")}
                  className={controlClass(Boolean(errors.subject), "h-11")}
                />
              )}
            </FormField>

            <FormField
              id={id("message")}
              label="Tell us more about your requirements"
              required
              error={errors.message}
              hint={`${values.message.length} / ${FIELD_LIMITS.message} characters`}
            >
              {(a11y) => (
                <Textarea
                  {...a11y}
                  name="message"
                  rows={5}
                  maxLength={FIELD_LIMITS.message}
                  placeholder="Share your objectives, audience, timeframe or any other details that will help us understand your needs."
                  value={values.message}
                  onChange={(event) => setValue("message", event.target.value)}
                  onBlur={() => handleBlur("message")}
                  className={controlClass(Boolean(errors.message), "min-h-32")}
                />
              )}
            </FormField>

            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor={id("website")}>Leave this field empty</label>
              <input
                id={id("website")}
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={values.website}
                onChange={(event) => setValue("website", event.target.value)}
              />
            </div>

            <div className="flex gap-3 rounded-xl border border-[#0f4a30]/20 bg-[#e6f5ea] p-4 text-sm leading-relaxed text-[#0f4a30]">
              <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p>Your enquiry will be sent to Summit Lab for follow-up.</p>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="h-12 w-full rounded-md bg-[#0f4a30] px-8 font-semibold text-white shadow-md shadow-[#0f4a30]/25 hover:bg-[#0b3a26] sm:w-auto"
            >
              {submitting ? "Sending…" : "Send enquiry"}
              {submitting ? <span className="sr-only">Please wait</span> : <Send aria-hidden="true" className="ml-2 size-4" />}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}
