import { http } from "@/services/api/client"
import type {
  VisitorAnalyticsSummary,
  VisitorEventRecord,
  VisitorPage,
} from "../types"

const API_OPTIONS = { apiPrefix: "/api/v1" } as const
const PUBLIC_API_OPTIONS = {
  ...API_OPTIONS,
  skipAuthRefresh: true,
  skipSessionHandling: true,
} as const


export const visitorService = {
  async recordEvent(payload: {
    visitorToken: string
    path: string
    eventType?: string
    referrer?: string
  }): Promise<VisitorEventRecord> {
    const response = await http.post<VisitorEventRecord>(
      "/public/visitors/events",
      payload,
      PUBLIC_API_OPTIONS,
    )
    return response.data
  },

  async getSummary(days = 30): Promise<VisitorAnalyticsSummary> {
    const response = await http.get<VisitorAnalyticsSummary>(
      "/admin/visitors/summary",
      { ...API_OPTIONS, query: { days } },
    )
    return response.data
  },

  async listEvents(page = 0, size = 25): Promise<VisitorPage<VisitorEventRecord>> {
    const response = await http.get<VisitorPage<VisitorEventRecord>>(
      "/admin/visitors/events",
      { ...API_OPTIONS, query: { page, size, sort: "visitedAt,desc" } },
    )
    return response.data
  },
}
