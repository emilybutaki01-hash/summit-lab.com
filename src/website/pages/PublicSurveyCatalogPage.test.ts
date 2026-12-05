import { describe, expect, it } from "vitest"
import type { SurveySummary } from "@/features/surveys/types"
import { isOpenPublicSurvey } from "./PublicSurveyCatalogPage"

const survey: SurveySummary = {
  id: "survey-1",
  title: "Customer feedback",
  category: "CUSTOMER_SATISFACTION",
  status: "PUBLISHED",
  participationMode: "ANONYMOUS",
  publicParticipationUrl: "/public/surveys/token-1",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
}

describe("public survey visibility", () => {
  it("only exposes published surveys that have a public participation URL", () => {
    expect(isOpenPublicSurvey(survey)).toBe(true)
    expect(isOpenPublicSurvey({ ...survey, status: "APPROVED" })).toBe(false)
    expect(isOpenPublicSurvey({ ...survey, status: "DRAFT" })).toBe(false)
    expect(isOpenPublicSurvey({ ...survey, publicParticipationUrl: undefined })).toBe(false)
    expect(isOpenPublicSurvey({ ...survey, slug: undefined, shareToken: "share-token", publicParticipationUrl: undefined })).toBe(true)
    expect(isOpenPublicSurvey({ ...survey, slug: undefined, shareToken: undefined, publicParticipationUrl: "/public/surveys/generated-token" })).toBe(true)
  })
})
