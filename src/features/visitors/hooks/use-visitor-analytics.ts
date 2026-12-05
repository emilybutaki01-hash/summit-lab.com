import { useQuery } from "@tanstack/react-query"
import { visitorService } from "../api/visitor-service"

export function useVisitorAnalytics(days: number, page: number) {
  return useQuery({
    queryKey: ["visitor-analytics", days, page],
    enabled: days > 0,
    queryFn: async () => {
      const [summary, events] = await Promise.all([
        visitorService.getSummary(days),
        visitorService.listEvents(page, 25),
      ])
      return { summary, events }
    },
  })
}
