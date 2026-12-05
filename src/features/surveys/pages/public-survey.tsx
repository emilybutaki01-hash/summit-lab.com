import { useEffect, useState, type FormEvent } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import { BrandMark } from "@/shared/components/branding/brand-mark"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Input } from "@/shared/components/forms/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { surveyService } from "../api/survey-service"
import type { PublicSurveyPayload, SurveyQuestion, SurveySubmissionRequest } from "../types"
import { isApiError } from "@/services/api/errors"

export function PublicSurvey() {
  const { publicToken, shareToken } = useParams()
  const [survey, setSurvey] = useState<PublicSurveyPayload>()
  const [answers, setAnswers] = useState<Record<string, SurveySubmissionRequest["answers"][number]>>({})
  const [respondentName, setRespondentName] = useState("")
  const [respondentEmail, setRespondentEmail] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    const request = shareToken
      ? surveyService.publicGetByShareToken(shareToken)
      : publicToken
        ? surveyService.publicGet(publicToken)
        : null
    if (!request) {
      setError("This survey link is invalid.")
      setLoading(false)
      return
    }

    void request.then(({ data }) => {
      if (active) setSurvey(data)
    }).catch((cause: unknown) => {
      if (active) setError(isApiError(cause) ? cause.message : "This survey could not be loaded.")
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [publicToken, shareToken])

  const allQuestions = survey?.sections.flatMap((section) => section.questions) ?? []

  function setAnswer(questionId: string, answer: SurveySubmissionRequest["answers"][number]) {
    setAnswers((current) => ({ ...current, [questionId]: answer }))
  }

  function answerQuestion(question: SurveyQuestion) {
    const answer = answers[question.id]
    if (question.questionType === "YES_NO") {
      return (
        <div className="flex gap-2">
          {["true", "false"].map((value) => (
            <label key={value} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
              <input
                type="radio"
                name={question.id}
                checked={answer?.textValue === value}
                onChange={() => setAnswer(question.id, { questionId: question.id, textValue: value })}
              />
              {value === "true" ? "Yes" : "No"}
            </label>
          ))}
        </div>
      )
    }
    if (question.questionType === "SINGLE_CHOICE" || question.questionType === "DROPDOWN") {
      return (
        <select
          value={answer?.selectedOptions?.[0] ?? ""}
          onChange={(event) => setAnswer(question.id, {
            questionId: question.id,
            selectedOptions: event.target.value ? [event.target.value] : [],
          })}
          className="h-9 w-full rounded-lg border border-input px-2.5 text-sm"
          required={question.required}
        >
          <option value="">Select an answer</option>
          {question.options?.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      )
    }
    if (question.questionType === "MULTIPLE_CHOICE") {
      const selected = answer?.selectedOptions ?? []
      return (
        <div className="flex flex-col gap-2">
          {question.options?.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={(event) => setAnswer(question.id, {
                  questionId: question.id,
                  selectedOptions: event.target.checked
                    ? [...selected, option]
                    : selected.filter((item) => item !== option),
                })}
              />
              {option}
            </label>
          ))}
        </div>
      )
    }
    if (question.questionType === "LONG_TEXT") {
      return <Textarea value={answer?.textValue ?? ""} onChange={(event) => setAnswer(question.id, { questionId: question.id, textValue: event.target.value })} required={question.required} />
    }
    if (question.questionType === "NUMBER" || question.questionType === "RATING_SCALE" || question.questionType === "LIKERT_SCALE") {
      const min = question.scaleMin
      const max = question.scaleMax
      if ((question.questionType === "RATING_SCALE" || question.questionType === "LIKERT_SCALE") && min !== undefined && max !== undefined && max - min <= 10) {
        return (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: max - min + 1 }, (_, index) => min + index).map((value) => (
              <label key={value} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                <input type="radio" name={question.id} checked={answer?.numericValue === value} onChange={() => setAnswer(question.id, { questionId: question.id, numericValue: value })} />
                {value}
              </label>
            ))}
          </div>
        )
      }
      return <Input type="number" min={min} max={max} value={answer?.numericValue ?? ""} onChange={(event) => setAnswer(question.id, { questionId: question.id, numericValue: event.target.value === "" ? undefined : Number(event.target.value) })} required={question.required} />
    }
    if (question.questionType === "DATE") {
      return <Input type="date" value={answer?.textValue ?? ""} onChange={(event) => setAnswer(question.id, { questionId: question.id, textValue: event.target.value })} required={question.required} />
    }
    return <Input value={answer?.textValue ?? ""} onChange={(event) => setAnswer(question.id, { questionId: question.id, textValue: event.target.value })} required={question.required} />
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!survey?.slug) {
      setError("This survey cannot accept responses because it has no public slug.")
      return
    }
    setSubmitting(true)
    setError("")
    const submission: SurveySubmissionRequest = {
      respondentName: respondentName.trim() || undefined,
      respondentEmail: respondentEmail.trim() || undefined,
      anonymous: survey.anonymousAllowed && !respondentName.trim(),
      answers: allQuestions
        .map((question) => answers[question.id])
        .filter((answer): answer is SurveySubmissionRequest["answers"][number] => answer !== undefined),
    }
    try {
      await surveyService.submitPublic(survey.slug, submission)
      toast.success("Response submitted", { description: "Thank you for participating." })
      setSubmitted(true)
    } catch (cause) {
      setError(isApiError(cause) ? cause.message : "Your response could not be submitted.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-background p-8 text-center">Loading survey…</div>
  if (error && !survey) return <div className="min-h-screen bg-background p-8"><div className="mx-auto max-w-xl rounded-lg border border-destructive/30 p-4 text-destructive">{error}</div></div>
  if (!survey) return null

  if (submitted) {
    return (
      <div className="min-h-screen bg-muted/30 px-4 py-12">
        <Card className="mx-auto max-w-xl text-center">
          <CardHeader><CardTitle>Response submitted</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">Thank you for participating. Your response has been recorded successfully.</p></CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4">
          <BrandMark className="size-9" />
          <div><p className="font-semibold">Summit Lab</p><p className="text-xs text-muted-foreground">Public survey</p></div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <form onSubmit={submit} className="flex flex-col gap-5">
          <Card>
            <CardHeader><CardTitle className="text-2xl">{survey.title}</CardTitle></CardHeader>
            {survey.description && <CardContent><p className="text-sm text-muted-foreground">{survey.description}</p></CardContent>}
          </Card>

          {!survey.anonymousAllowed && (
            <Card>
              <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium">Name<Input value={respondentName} onChange={(event) => setRespondentName(event.target.value)} required /></label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">Email<Input type="email" value={respondentEmail} onChange={(event) => setRespondentEmail(event.target.value)} required /></label>
              </CardContent>
            </Card>
          )}

          {survey.sections.map((section) => (
            <Card key={section.id}>
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
                {section.description && <p className="text-sm text-muted-foreground">{section.description}</p>}
              </CardHeader>
              {section.questions.length > 0 && (
                <CardContent className="flex flex-col gap-5">
                  {section.questions.map((question) => (
                    <div key={question.id} className="flex flex-col gap-2">
                      <label className="text-sm font-medium">{question.prompt}{question.required && <span className="ml-1 text-destructive">*</span>}</label>
                      {question.helpText && <p className="text-xs text-muted-foreground">{question.helpText}</p>}
                      {answerQuestion(question)}
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}

          {allQuestions.length === 0 && (
            <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">This survey has no published questions yet.</CardContent></Card>
          )}

          {error && <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>}
          {allQuestions.length > 0 && (
            <div className="flex justify-end">
              <Button type="submit" size="lg" disabled={submitting}>{submitting ? "Submitting…" : "Submit response"}</Button>
            </div>
          )}
        </form>
      </main>
    </div>
  )
}
