import type { ApiErrorBody, RawValidationErrors } from "./types"

export const ErrorCodes = {
  SESSION_EXPIRED: "SESSION_EXPIRED",
  REFRESH_TOKEN_MISSING: "REFRESH_TOKEN_MISSING",
  CSRF_VALIDATION_FAILED: "CSRF_VALIDATION_FAILED",
  NETWORK_ERROR: "NETWORK_ERROR",
  UNKNOWN: "UNKNOWN",
} as const

function normalizeValidationErrors(raw?: RawValidationErrors): Record<string, string> {
  if (!raw) return {}
  if (Array.isArray(raw)) {
    return raw.reduce<Record<string, string>>((acc, item) => {
      const message = item.message ?? item.defaultMessage
      if (item.field && message) acc[item.field] = message
      return acc
    }, {})
  }
  return Object.fromEntries(
    Object.entries(raw).map(([field, value]) => [field, Array.isArray(value) ? value.join(" ") : value]),
  )
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly path?: string
  readonly fieldErrors: Record<string, string>
  readonly body?: ApiErrorBody

  constructor(params: {
    status: number
    code: string
    message: string
    path?: string
    fieldErrors?: Record<string, string>
    body?: ApiErrorBody
  }) {
    super(params.message)
    this.name = "ApiError"
    this.status = params.status
    this.code = params.code
    this.path = params.path
    this.fieldErrors = params.fieldErrors ?? {}
    this.body = params.body
  }

  static fromResponse(response: Response, body: unknown) {
    const errorBody = (body && typeof body === "object" ? body : {}) as ApiErrorBody
    return new ApiError({
      status: errorBody.status ?? response.status,
      code: errorBody.code ?? ErrorCodes.UNKNOWN,
      message: errorBody.message || errorBody.error || response.statusText || "Request failed.",
      path: errorBody.path,
      fieldErrors: normalizeValidationErrors(errorBody.validationErrors),
      body: errorBody,
    })
  }

  static network() {
    return new ApiError({
      status: 0,
      code: ErrorCodes.NETWORK_ERROR,
      message: "We couldn't reach the Summit Lab server. Check your connection and try again.",
    })
  }

  get isCsrfFailure() {
    return this.status === 403 && this.code === ErrorCodes.CSRF_VALIDATION_FAILED
  }

  get isSessionExpired() {
    return this.status === 401 && this.code === ErrorCodes.SESSION_EXPIRED
  }

  get isSessionUnavailable() {
    return this.isSessionExpired || (this.status === 401 && this.code === ErrorCodes.REFRESH_TOKEN_MISSING)
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
