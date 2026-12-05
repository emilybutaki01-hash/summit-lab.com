import { env } from "./env"

export const apiConfig = {
  baseUrl: env.apiBaseUrl,
  prefix: "/api/v1",
  csrfHeaderName: "X-XSRF-TOKEN",
  csrfCookieName: "XSRF-TOKEN",
  accessCookieName: "SUMMIT_ACCESS_TOKEN",
  refreshCookieName: "SUMMIT_REFRESH_TOKEN",
} as const
