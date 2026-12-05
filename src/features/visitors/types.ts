export interface StartVisitorSessionRequest {
  visitorId?: string
  sessionId?: string
}

export interface VisitorSession {
  sessionId: string
  visitorId: string
  startedAt: string
  lastActivityAt: string
  endedAt: string | null
  durationSeconds: number
  active: boolean
  inactivityTimeoutSeconds: number
  recommendedHeartbeatSeconds: number
}

export interface RecordPageViewRequest {
  sessionId: string
  pagePath: string
  pageTitle?: string
}

export interface PageViewRecord {
  id: number
  sessionId: string
  pagePath: string
  pageTitle: string | null
  viewedAt: string
  deduplicated: boolean
}

export interface VisitorAnalyticsSummary {
  totalEvents: number
  uniqueVisitors: number
  eventsLast24Hours: number
  eventsLast7Days: number
  generatedAt: string
  topPaths: Record<string, number>
}

export interface VisitorEventRecord {
  id: string
  visitorToken: string
  path: string
  eventType: string | null
  referrer: string | null
  visitedAt: string
}

export interface VisitsOverTimePoint {
  date: string
  visits: number
  uniqueVisitors: number
  pageViews: number
}

export interface TopVisitedPage {
  pagePath: string
  pageTitle: string | null
  views: number
  uniqueVisitors: number
}

export interface VisitorPage<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export interface ActiveVisitorsSnapshot {
  activeSessions: number
  uniqueActiveVisitors: number
  inactivityTimeoutMinutes: number
  asOf: string
}
