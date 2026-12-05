import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { visitorService } from "./visitor-service"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("visitor analytics API contract", () => {
  it("uses the public tracking routes without authenticated session refresh", async () => {
    const post = vi.spyOn(http, "post").mockResolvedValue({ data: { id: "event-1" } } as never)
    await visitorService.recordEvent({ visitorToken: "visitor-1", path: "/blog", eventType: "PAGE_VIEW" })
    expect(post).toHaveBeenCalledWith(
      "/public/visitors/events",
      { visitorToken: "visitor-1", path: "/blog", eventType: "PAGE_VIEW" },
      { apiPrefix: "/api/v1", skipAuthRefresh: true, skipSessionHandling: true },
    )
  })

  it("uses the backend admin event and summary routes", async () => {
    const get = vi.spyOn(http, "get")
      .mockResolvedValueOnce({ data: { totalEvents: 1 } } as never)
      .mockResolvedValueOnce({ data: { content: [], page: 2 } } as never)
    await visitorService.getSummary(30)
    await visitorService.listEvents(2, 25)
    expect(get).toHaveBeenNthCalledWith(1, "/admin/visitors/summary", {
      apiPrefix: "/api/v1",
      query: { days: 30 },
    })
    expect(get).toHaveBeenNthCalledWith(2, "/admin/visitors/events", {
      apiPrefix: "/api/v1",
      query: { page: 2, size: 25, sort: "visitedAt,desc" },
    })
  })
})
