import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { surveyService } from "./survey-service"

afterEach(() => vi.restoreAllMocks())

function page(content: unknown[], pageNumber: number, totalPages: number) {
  return {
    success: true,
    data: {
      content,
      page: pageNumber,
      size: 1,
      totalElements: 2,
      totalPages,
      first: pageNumber === 0,
      last: pageNumber === totalPages - 1,
    },
  }
}

describe("public survey retrieval", () => {
  it("retrieves every public page without changing the public API contract", async () => {
    const get = vi.spyOn(http, "get")
      .mockResolvedValueOnce(page([{ id: "survey-1", status: "PUBLISHED" }], 0, 2) as never)
      .mockResolvedValueOnce(page([{ id: "survey-2", status: "PUBLISHED" }], 1, 2) as never)

    const response = await surveyService.publicList()

    expect(response.data.content.map((survey) => survey.id)).toEqual(["survey-1", "survey-2"])
    expect(get).toHaveBeenNthCalledWith(1, "/public/surveys", {
      skipAuthRefresh: true,
      skipSessionHandling: true,
    })
    expect(get).toHaveBeenNthCalledWith(2, "/public/surveys", {
      skipAuthRefresh: true,
      skipSessionHandling: true,
      query: { page: 1, size: 1 },
    })
  })
})
