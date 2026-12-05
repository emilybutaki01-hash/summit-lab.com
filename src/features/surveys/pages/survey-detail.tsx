import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ExternalLink, Plus, RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Badge } from "@/shared/components/ui/badge"
import { Textarea } from "@/shared/components/ui/textarea"
import { Input } from "@/shared/components/forms/input"
import { surveyService } from "../api/survey-service"
import type { CreateSurveyRequest, QuestionType, SurveyDetail as SurveyDetailType, SurveySubmission } from "../types"
import { isApiError } from "@/services/api/errors"
import { usePermissions } from "@/features/auth/hooks/use-permissions"
import { PERMISSIONS } from "@/features/auth/types"
import { routes } from "@/config/routes.config"

const questionTypes: QuestionType[] = [
  "SHORT_TEXT", "LONG_TEXT", "SINGLE_CHOICE", "MULTIPLE_CHOICE", "YES_NO",
  "DROPDOWN", "RATING_SCALE", "LIKERT_SCALE", "NUMBER", "DATE",
]

function humanize(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function DetailRow({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-border/60 py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value ?? "—"}</span>
    </div>
  )
}

function toSurveyRequest(survey: SurveyDetailType): CreateSurveyRequest {
  return {
    title: survey.title,
    slug: survey.slug,
    description: survey.description,
    departmentId: survey.departmentId,
    researchProjectId: survey.researchProjectId,
    anonymousAllowed: survey.anonymousAllowed,
    requiresAuthentication: survey.requiresAuthentication,
    allowMultipleSubmissions: survey.allowMultipleSubmissions,
    maxSubmissions: survey.maxSubmissions,
    opensAt: survey.opensAt,
    closesAt: survey.closesAt,
    sections: (survey.sections ?? []).map((section) => ({
      title: section.title,
      description: section.description,
      sortOrder: section.sortOrder,
      questions: section.questions.map((question) => ({
        prompt: question.prompt,
        helpText: question.helpText,
        questionType: question.questionType,
        required: question.required,
        sortOrder: question.sortOrder,
        options: question.options,
        scaleMin: question.scaleMin,
        scaleMax: question.scaleMax,
      })),
    })),
  }
}

export function SurveyDetail() {
  const { surveyId } = useParams()
  const navigate = useNavigate()
  const { hasPermission, isSuperAdmin } = usePermissions()
  const [survey, setSurvey] = useState<SurveyDetailType>()
  const [analytics, setAnalytics] = useState<Record<string, unknown>>({})
  const [submissions, setSubmissions] = useState<SurveySubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [prompt, setPrompt] = useState("")
  const [questionType, setQuestionType] = useState<QuestionType>("SHORT_TEXT")
  const [savingQuestion, setSavingQuestion] = useState(false)
  const [savingAction, setSavingAction] = useState(false)
  const canUpdate = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_UPDATE)
  const canPublish = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_PUBLISH)
  const canDelete = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_DELETE)
  const canSeeAnalytics = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_ANALYTICS_VIEW)
  const canSeeResponses = isSuperAdmin || hasPermission(PERMISSIONS.SURVEY_RESPONSES_VIEW)

  async function load() {
    if (!surveyId) return
    setLoading(true)
    setError("")
    const requests = [
      surveyService.get(surveyId),
      ...(canSeeAnalytics ? [surveyService.analytics(surveyId)] : []),
      ...(canSeeResponses ? [surveyService.submissions(surveyId, { page: 0, size: 20 })] : []),
    ] as const
    try {
      const results = await Promise.all(requests)
      setSurvey(results[0].data)
      if (canSeeAnalytics && results[1]) {
        const data = results[1].data
        setAnalytics(typeof data === "object" && data !== null ? data as Record<string, unknown> : {})
      } else {
        setAnalytics({})
      }
      const submissionResult = results[canSeeAnalytics ? 2 : 1]
      if (canSeeResponses && submissionResult && "content" in submissionResult.data) {
        setSubmissions(submissionResult.data.content)
      } else {
        setSubmissions([])
      }
    } catch (cause) {
      setError(isApiError(cause) ? cause.message : "Could not load the survey.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [surveyId, canSeeAnalytics, canSeeResponses])

  async function addQuestion(event: FormEvent) {
    event.preventDefault()
    if (!surveyId || !survey || !prompt.trim()) return
    const sections = survey.sections.length
      ? survey.sections.map((section) => ({
          title: section.title,
          description: section.description,
          sortOrder: section.sortOrder,
          questions: section.questions.map((question) => ({
            prompt: question.prompt,
            helpText: question.helpText,
            questionType: question.questionType,
            required: question.required,
            sortOrder: question.sortOrder,
            options: question.options,
            scaleMin: question.scaleMin,
            scaleMax: question.scaleMax,
          })),
        }))
      : [{ title: "Questions", sortOrder: 0, questions: [] }]
    const target = sections[0]
    target.questions.push({
      prompt: prompt.trim(),
      questionType,
      required: true,
      sortOrder: target.questions.length,
      ...(questionType === "RATING_SCALE" || questionType === "LIKERT_SCALE"
        ? { scaleMin: 1, scaleMax: 5 }
        : {}),
    })
    setSavingQuestion(true)
    try {
      const response = await surveyService.update(surveyId, { ...toSurveyRequest(survey), sections })
      setSurvey(response.data)
      setPrompt("")
      toast.success("Question added")
    } catch (cause) {
      toast.error(isApiError(cause) ? cause.message : "Could not update the questionnaire.")
    } finally {
      setSavingQuestion(false)
    }
  }

  async function publish() {
    if (!surveyId) return
    setSavingAction(true)
    try {
      const response = await surveyService.publish(surveyId)
      setSurvey(response.data)
      toast.success("Survey published")
    } catch (cause) {
      toast.error(isApiError(cause) ? cause.message : "Could not publish the survey.")
    } finally {
      setSavingAction(false)
    }
  }

  async function close() {
    if (!surveyId) return
    setSavingAction(true)
    try {
      const response = await surveyService.close(surveyId)
      setSurvey(response.data)
      toast.success("Survey closed")
    } catch (cause) {
      toast.error(isApiError(cause) ? cause.message : "Could not close the survey.")
    } finally {
      setSavingAction(false)
    }
  }

  async function remove() {
    if (!surveyId || !window.confirm("Delete this survey? This action cannot be undone.")) return
    setSavingAction(true)
    try {
      await surveyService.remove(surveyId)
      toast.success("Survey deleted")
      navigate(routes.surveys)
    } catch (cause) {
      toast.error(isApiError(cause) ? cause.message : "Could not delete the survey.")
    } finally {
      setSavingAction(false)
    }
  }

  if (loading) return <div className="py-16 text-center text-sm text-muted-foreground">Loading survey…</div>
  if (error) return <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-destructive">{error}</div>
  if (!survey) return null

  const publicLink = survey.slug ? routes.publicSurveyFor(survey.slug) : undefined
  const shareLink = survey.shareToken ? routes.publicSurveyShareFor(survey.shareToken) : undefined

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Button variant="ghost" size="sm" onClick={() => navigate(routes.surveys)}><ArrowLeft /> Back to surveys</Button>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="page-title">{survey.title}</h1>
            <Badge variant="outline">{humanize(survey.status)}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{survey.slug ?? survey.id}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void load()}><RefreshCw /> Refresh</Button>
          {publicLink && survey.status === "PUBLISHED" && <Button variant="outline" render={<Link to={publicLink} target="_blank" />}><ExternalLink /> Public survey</Button>}
          {shareLink && <Button variant="outline" render={<Link to={shareLink} target="_blank" />}><ExternalLink /> Share link</Button>}
          {canPublish && survey.status !== "PUBLISHED" && survey.status !== "CLOSED" && survey.status !== "ARCHIVED" && <Button onClick={() => void publish()} disabled={savingAction}>Publish</Button>}
          {canUpdate && survey.status === "PUBLISHED" && <Button variant="outline" onClick={() => void close()} disabled={savingAction}>Close</Button>}
          {canDelete && <Button variant="destructive" onClick={() => void remove()} disabled={savingAction}><Trash2 /> Delete</Button>}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Survey details</CardTitle></CardHeader>
        <CardContent>
          <DetailRow label="Description" value={survey.description} />
          <DetailRow label="Department" value={survey.departmentName} />
          <DetailRow label="Owner" value={survey.ownerName} />
          <DetailRow label="Anonymous responses" value={survey.anonymousAllowed ? "Allowed" : "Not allowed"} />
          <DetailRow label="Authentication" value={survey.requiresAuthentication ? "Required" : "Not required"} />
          <DetailRow label="Multiple submissions" value={survey.allowMultipleSubmissions ? "Allowed" : "Not allowed"} />
          <DetailRow label="Maximum submissions" value={survey.maxSubmissions} />
          <DetailRow label="Opens" value={survey.opensAt ? new Date(survey.opensAt).toLocaleString() : undefined} />
          <DetailRow label="Closes" value={survey.closesAt ? new Date(survey.closesAt).toLocaleString() : undefined} />
          <DetailRow label="Submissions" value={survey.submissionCount} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Questionnaire</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {survey.sections.map((section) => (
            <section key={section.id} className="rounded-lg border p-4">
              <h2 className="font-semibold">{section.title}</h2>
              {section.description && <p className="mt-1 text-sm text-muted-foreground">{section.description}</p>}
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                {section.questions.map((question) => <li key={question.id} className="text-sm">{question.prompt}<span className="ml-2 text-xs text-muted-foreground">({humanize(question.questionType)}{question.required ? ", required" : ""})</span></li>)}
              </ol>
            </section>
          ))}
          {survey.sections.length === 0 && <p className="text-sm text-muted-foreground">No questions have been added.</p>}
          {canUpdate && survey.status === "DRAFT" && (
            <form onSubmit={addQuestion} className="flex flex-col gap-3 border-t pt-4">
              <h3 className="font-semibold">Add question</h3>
              <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Enter your question" maxLength={1000} required />
              <div className="flex flex-wrap items-center gap-3">
                <select value={questionType} onChange={(event) => setQuestionType(event.target.value as QuestionType)} className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm">
                  {questionTypes.map((type) => <option key={type} value={type}>{humanize(type)}</option>)}
                </select>
                <Button type="submit" disabled={savingQuestion || !prompt.trim()}><Plus /> {savingQuestion ? "Saving…" : "Add question"}</Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {canSeeAnalytics && (
        <Card>
          <CardHeader><CardTitle>Survey analytics</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(analytics).length
              ? Object.entries(analytics).map(([key, value]) => <DetailRow key={key} label={humanize(key)} value={typeof value === "object" ? JSON.stringify(value) : String(value)} />)
              : <p className="text-sm text-muted-foreground">No analytics data is available.</p>}
          </CardContent>
        </Card>
      )}

      {canSeeResponses && (
        <Card>
          <CardHeader><CardTitle>Recent submissions</CardTitle></CardHeader>
          <CardContent>
            {submissions.length
              ? <ul className="divide-y">{submissions.map((submission) => <li key={submission.id} className="flex justify-between gap-4 py-3 text-sm"><span>{submission.anonymous ? "Anonymous" : submission.respondentName || submission.respondentEmail || "Respondent"}</span><time dateTime={submission.submittedAt}>{new Date(submission.submittedAt).toLocaleString()}</time></li>)}</ul>
              : <p className="text-sm text-muted-foreground">No submissions are available.</p>}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
