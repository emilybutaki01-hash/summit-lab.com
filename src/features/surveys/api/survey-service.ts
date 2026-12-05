import { http } from "@/services/api/client"
import type {
  CreateSurveyRequest,
  PageResponse,
  PublicSurveyPayload,
  SurveyDetail,
  SurveySubmission,
  SurveySubmissionRequest,
  SurveySummary,
} from "../types"

const PUBLIC_OPTIONS = {
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const

export const surveyService = {
  list(query: Record<string, string | number | boolean | undefined>) {
    return http.get<PageResponse<SurveySummary>>("/admin/surveys", { query })
  },
  get(surveyId: string) {
    return http.get<SurveyDetail>(`/admin/surveys/${encodeURIComponent(surveyId)}`)
  },
  create(body: CreateSurveyRequest) {
    return http.post<SurveyDetail>("/admin/surveys", body)
  },
  update(surveyId: string, body: CreateSurveyRequest) {
    return http.put<SurveyDetail>(`/admin/surveys/${encodeURIComponent(surveyId)}`, body)
  },
  publish(surveyId: string) {
    return http.patch<SurveyDetail>(`/admin/surveys/${encodeURIComponent(surveyId)}/publish`)
  },
  close(surveyId: string) {
    return http.patch<SurveyDetail>(`/admin/surveys/${encodeURIComponent(surveyId)}/close`)
  },
  remove(surveyId: string) {
    return http.delete<unknown>(`/admin/surveys/${encodeURIComponent(surveyId)}`)
  },
  submissions(surveyId: string, query?: Record<string, string | number | boolean | undefined>) {
    return http.get<PageResponse<SurveySubmission>>(
      `/admin/surveys/${encodeURIComponent(surveyId)}/submissions`,
      { query },
    )
  },
  analytics(surveyId: string) {
    return http.get<unknown>(`/admin/surveys/${encodeURIComponent(surveyId)}/analytics`)
  },
  calendar() {
    return http.get<unknown[]>("/admin/surveys/calendar")
  },
  templates() {
    return http.get<unknown[]>("/admin/surveys/templates")
  },
  createTemplate(body: unknown) {
    return http.post<unknown>("/admin/surveys/templates", body)
  },
  async publicList(query: Record<string, string | number | boolean | undefined> = {}) {
    const first = await http.get<PageResponse<SurveySummary>>("/public/surveys", {
      ...PUBLIC_OPTIONS,
      ...(Object.keys(query).length > 0 ? { query } : {}),
    })
    const page = first.data
    if (!page || page.totalPages <= 1) return first

    const content = [...page.content]
    for (let pageNumber = 1; pageNumber < page.totalPages; pageNumber += 1) {
      const next = await http.get<PageResponse<SurveySummary>>("/public/surveys", {
        ...PUBLIC_OPTIONS,
        query: {
          ...query,
          page: pageNumber,
          size: page.size,
        },
      })
      content.push(...next.data.content)
    }

    return {
      ...first,
      data: {
        ...page,
        content,
        page: 0,
        totalElements: content.length,
        totalPages: 1,
        first: true,
        last: true,
      },
    }
  },
  publicGet(slug: string) {
    return http.get<PublicSurveyPayload>(
      `/public/surveys/${encodeURIComponent(slug)}`,
      PUBLIC_OPTIONS,
    )
  },
  publicGetByShareToken(shareToken: string) {
    return http.get<PublicSurveyPayload>(
      `/public/surveys/share/${encodeURIComponent(shareToken)}`,
      PUBLIC_OPTIONS,
    )
  },
  submitPublic(slug: string, body: SurveySubmissionRequest) {
    return http.post<SurveySubmission>(
      `/public/surveys/${encodeURIComponent(slug)}/submissions`,
      body,
      PUBLIC_OPTIONS,
    )
  },
}
