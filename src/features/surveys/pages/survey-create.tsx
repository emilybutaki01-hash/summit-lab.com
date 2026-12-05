import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Input } from "@/shared/components/forms/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { surveyService } from "../api/survey-service"
import { routes } from "@/config/routes.config"
import type { CreateSurveyRequest, QuestionType, SurveyQuestionRequest } from "../types"
import { isApiError } from "@/services/api/errors"

const questionTypes: QuestionType[] = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "SINGLE_CHOICE",
  "MULTIPLE_CHOICE",
  "YES_NO",
  "DROPDOWN",
  "RATING_SCALE",
  "LIKERT_SCALE",
  "NUMBER",
  "DATE",
]

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium">{label}{children}</label>
}

export function SurveyCreate() {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [form, setForm] = useState<CreateSurveyRequest>({
    title: "",
    anonymousAllowed: true,
    requiresAuthentication: false,
    allowMultipleSubmissions: false,
    sections: [{ title: "Questions", sortOrder: 0, questions: [] }],
  })
  const [prompt, setPrompt] = useState("")
  const [questionType, setQuestionType] = useState<QuestionType>("SHORT_TEXT")
  const [optionsText, setOptionsText] = useState("")
  const [required, setRequired] = useState(true)

  function update<K extends keyof CreateSurveyRequest>(key: K, value: CreateSurveyRequest[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function addQuestion() {
    if (!prompt.trim()) return
    const questions = form.sections[0].questions
    const question: SurveyQuestionRequest = {
      prompt: prompt.trim(),
      questionType,
      required,
      sortOrder: questions.length,
      ...(questionType === "SINGLE_CHOICE" || questionType === "MULTIPLE_CHOICE" || questionType === "DROPDOWN"
        ? { options: optionsText.split("\n").map((option) => option.trim()).filter(Boolean) }
        : {}),
      ...(questionType === "RATING_SCALE" || questionType === "LIKERT_SCALE"
        ? { scaleMin: 1, scaleMax: 5 }
        : {}),
    }
    update("sections", [{ ...form.sections[0], questions: [...questions, question] }])
    setPrompt("")
    setOptionsText("")
  }

  function removeQuestion(index: number) {
    update("sections", [{
      ...form.sections[0],
      questions: form.sections[0].questions
        .filter((_, questionIndex) => questionIndex !== index)
        .map((question, sortOrder) => ({ ...question, sortOrder })),
    }])
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (form.sections[0].questions.length === 0) {
      setError("Add at least one question before creating the survey.")
      return
    }
    setSaving(true)
    setError("")
    try {
      const response = await surveyService.create(form)
      toast.success("Survey created")
      navigate(routes.surveyDetailsFor(response.data.id))
    } catch (cause) {
      setError(isApiError(cause) ? cause.message : "Could not create the survey.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <Button type="button" variant="ghost" size="sm" onClick={() => navigate(routes.surveys)}><ArrowLeft /> Back to surveys</Button>
          <h1 className="page-title mt-2">Create survey</h1>
        </div>
        <Button type="submit" disabled={saving || !form.title.trim() || form.sections[0].questions.length === 0}>
          <Save /> {saving ? "Creating…" : "Create survey"}
        </Button>
      </div>

      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</div>}

      <Card>
        <CardHeader><CardTitle>Survey details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Title *"><Input value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={240} required /></Field>
          <Field label="Public slug"><Input value={form.slug ?? ""} onChange={(event) => update("slug", event.target.value || undefined)} maxLength={260} /></Field>
          <div className="md:col-span-2"><Field label="Description"><Textarea value={form.description ?? ""} maxLength={2000} onChange={(event) => update("description", event.target.value || undefined)} /></Field></div>
          <Field label="Department ID"><Input value={form.departmentId ?? ""} onChange={(event) => update("departmentId", event.target.value || undefined)} /></Field>
          <Field label="Research project ID"><Input value={form.researchProjectId ?? ""} onChange={(event) => update("researchProjectId", event.target.value || undefined)} /></Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Participation and schedule</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.anonymousAllowed} onChange={(event) => update("anonymousAllowed", event.target.checked)} /> Allow anonymous responses</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.requiresAuthentication} onChange={(event) => update("requiresAuthentication", event.target.checked)} /> Require authentication to respond</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.allowMultipleSubmissions} onChange={(event) => update("allowMultipleSubmissions", event.target.checked)} /> Allow multiple submissions</label>
          <Field label="Maximum submissions"><Input type="number" min="1" value={form.maxSubmissions ?? ""} onChange={(event) => update("maxSubmissions", event.target.value ? Number(event.target.value) : undefined)} /></Field>
          <Field label="Opens at"><Input type="datetime-local" onChange={(event) => update("opensAt", event.target.value ? new Date(event.target.value).toISOString() : undefined)} /></Field>
          <Field label="Closes at"><Input type="datetime-local" onChange={(event) => update("closesAt", event.target.value ? new Date(event.target.value).toISOString() : undefined)} /></Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Questions</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-4">
          {form.sections[0].questions.map((question, index) => (
            <div key={`${question.sortOrder}-${question.prompt}`} className="flex items-start justify-between gap-4 rounded-lg border p-3">
              <div><p className="font-medium">{index + 1}. {question.prompt}</p><p className="mt-1 text-xs text-muted-foreground">{question.questionType}{question.required ? " · Required" : ""}</p></div>
              <Button type="button" variant="ghost" size="sm" aria-label={`Remove question ${index + 1}`} onClick={() => removeQuestion(index)}><Trash2 /></Button>
            </div>
          ))}
          <Field label="Question *"><Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={1000} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select value={questionType} onChange={(event) => setQuestionType(event.target.value as QuestionType)} className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm">
                {questionTypes.map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={required} onChange={(event) => setRequired(event.target.checked)} /> Required</label>
          </div>
          {["SINGLE_CHOICE", "MULTIPLE_CHOICE", "DROPDOWN"].includes(questionType) && (
            <Field label="Options (one per line)"><Textarea value={optionsText} onChange={(event) => setOptionsText(event.target.value)} /></Field>
          )}
          <div><Button type="button" variant="outline" onClick={addQuestion} disabled={!prompt.trim()}><Plus /> Add question</Button></div>
        </CardContent>
      </Card>
    </form>
  )
}
