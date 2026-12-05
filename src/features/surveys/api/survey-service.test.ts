import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { surveyService } from "./survey-service"

const response = { success: true, message: "ok", data: {}, timestamp: "" }

afterEach(() => {
  vi.restoreAllMocks()
})

describe("survey API contract", () => {
  it("preserves existing survey endpoints, methods, query parameters, and payloads", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(response as never)
    const post = vi.spyOn(http, "post").mockResolvedValue(response as never)
    const put = vi.spyOn(http, "put").mockResolvedValue(response as never)
    const patch = vi.spyOn(http, "patch").mockResolvedValue(response as never)
    const query = { status: "PUBLISHED", page: 2, size: 20 }
    const createPayload = { title: "Customer feedback", category: "CUSTOMER_SATISFACTION" as const, participationMode: "ANONYMOUS" as const }
    const updatePayload = { title: "Updated survey" }
    const workflowPayload = { remarks: "Reviewed", extendedUntil: "2026-12-01T00:00:00Z" }
    const responsePayload = { submitFinal: true, answers: [{ questionId: "question-1", textValue: "Answer" }] }
    const questionPayload = {
      questionNumber: "Q1",
      displayOrder: 1,
      questionText: "How was your experience?",
      questionType: "SHORT_TEXT" as const,
      required: true,
    }
    const sectionPayload = { title: "About you", displayOrder: 1 }

    await surveyService.dashboard()
    await surveyService.list(query)
    await surveyService.get("survey-1")
    await surveyService.create(createPayload)
    await surveyService.update("survey-1", updatePayload)
    await surveyService.publish("survey-1")
    await surveyService.close("survey-1")
    await surveyService.submissions("survey-1", { page: 0, size: 20 })
    await surveyService.analytics("survey-1")
    await surveyService.calendar()
    await surveyService.templates()
    await surveyService.publicList()
    await surveyService.publicGet("token /1")
    await surveyService.submitPublic("token /1", responsePayload)

    expect(get.mock.calls).toEqual([
      ["/admin/surveys", { query: { page: 0, size: 100 } }],
      ["/admin/surveys", { query }],
      ["/admin/surveys/survey-1"],
      ["/admin/surveys/survey-1/submissions", { query: { page: 0, size: 20 } }],
      ["/admin/surveys/survey-1/analytics"],
      ["/admin/surveys/calendar"],
      ["/admin/surveys/templates"],
      ["/public/surveys"],
      ["/public/surveys/token%20%2F1", { skipAuthRefresh: true, skipSessionHandling: true }],
    ])
    expect(post.mock.calls).toEqual([
      ["/admin/surveys", createPayload],
      ["/public/surveys/token%20%2F1/submissions", {
        respondentName: undefined,
        anonymous: true,
        answers: [{ questionId: "question-1", textValue: "Answer", selectedOptions: undefined, numericValue: undefined }],
      }, { skipAuthRefresh: true, skipSessionHandling: true }],
    ])
    expect(put.mock.calls).toEqual([
      ["/admin/surveys/survey-1", updatePayload],
    ])
    expect(patch.mock.calls).toEqual([
      ["/admin/surveys/survey-1/publish"],
      ["/admin/surveys/survey-1/close"],
    ])
  })
})
