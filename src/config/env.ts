function readNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, ""),
  idleTimeoutSeconds: readNumber(import.meta.env.VITE_IDLE_TIMEOUT_SECONDS, 180),
  accessTokenTtlSeconds: readNumber(import.meta.env.VITE_ACCESS_TOKEN_TTL_SECONDS, 900),
} as const
