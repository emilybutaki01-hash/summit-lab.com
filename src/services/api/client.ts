import { apiConfig } from "@/config/api.config"
import { ApiError } from "./errors"
import type { ApiSuccess, HttpMethod, QueryParams } from "./types"

export interface RequestOptions {
  method?: HttpMethod
  body?: unknown
  query?: QueryParams
  apiPrefix?: string
  signal?: AbortSignal
  keepalive?: boolean
  /** Do not attempt a refresh-token rotation when this request returns 401. */
  skipAuthRefresh?: boolean
  /** Do not notify the app-wide session-expired handler when this request returns 401. */
  skipSessionHandling?: boolean
}

type SessionExpiredHandler = (error: ApiError) => void

let sessionExpiredHandler: SessionExpiredHandler | null = null
let csrfRequest: Promise<string> | null = null
let refreshRequest: Promise<ApiSuccess<unknown>> | null = null
let csrfHeaderName: string = apiConfig.csrfHeaderName

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null) {
  sessionExpiredHandler = handler
}

export function withSharedSessionRefresh(
  refresh: () => Promise<ApiSuccess<unknown>>,
): Promise<ApiSuccess<unknown>> {
  if (refreshRequest) return refreshRequest
  refreshRequest = refresh().finally(() => {
    refreshRequest = null
  })
  return refreshRequest
}

function buildUrl(path: string, query?: QueryParams, apiPrefix: string = apiConfig.prefix) {
  const url = `${apiConfig.baseUrl}${apiPrefix}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) params.append(key, String(value))
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { message: text }
  }
}

async function send(url: string, init: RequestInit) {
  try {
    return await fetch(url, { ...init, credentials: "include", cache: "no-store" })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    throw ApiError.network()
  }
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== "undefined" && value instanceof FormData
}

/**
 * Fetches a fresh CSRF token. The backend also sets its CSRF cookie on this
 * response; concurrent callers share one in-flight request.
 */
export function fetchCsrfToken(): Promise<string> {
  if (csrfRequest) return csrfRequest
  csrfRequest = (async () => {
    const response = await send(buildUrl("/auth/csrf"), { headers: { Accept: "application/json" } })
    const body = await parseBody(response)
    if (!response.ok) throw ApiError.fromResponse(response, body)
    const data = (body as ApiSuccess<{ headerName?: unknown; token?: unknown }> | null)?.data
    const token = data?.token
    if (typeof token !== "string" || !token) {
      throw new ApiError({ status: 500, code: "CSRF_TOKEN_MISSING", message: "The server did not return a security token." })
    }
    if (typeof data.headerName === "string" && data.headerName) csrfHeaderName = data.headerName
    return token
  })().finally(() => {
    csrfRequest = null
  })
  return csrfRequest
}

async function rawRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const method = options.method ?? "GET"
  const headers: Record<string, string> = { Accept: "application/json" }
  if (options.body !== undefined && !isFormData(options.body)) {
    headers["Content-Type"] = "application/json"
  }
  if (method !== "GET") {
    const csrfToken = await fetchCsrfToken()
    headers[csrfHeaderName] = csrfToken
  }

  const response = await send(buildUrl(path, options.query, options.apiPrefix), {
    method,
    headers,
    body: options.body === undefined
      ? undefined
      : isFormData(options.body)
        ? options.body
        : JSON.stringify(options.body),
    signal: options.signal,
    keepalive: options.keepalive,
  })
  const body = await parseBody(response)

  if (!response.ok) {
    const error = ApiError.fromResponse(response, body)
    if (error.isCsrfFailure) {
      void fetchCsrfToken().catch(() => undefined)
      throw new ApiError({
        status: error.status,
        code: error.code,
        message: "Your security token expired. We've refreshed it, please try again.",
        path: error.path,
        body: error.body,
      })
    }
    throw error
  }

  return body as ApiSuccess<T>
}

/** Rotates the refresh token cookie. All refresh callers share one rotation. */
export function rotateSession(): Promise<ApiSuccess<unknown>> {
  return withSharedSessionRefresh(() => rawRequest<unknown>("/auth/refresh", { method: "POST" }))
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  try {
    return await rawRequest<T>(path, options)
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error

    if (error.isSessionExpired) {
      if (!options.skipSessionHandling) sessionExpiredHandler?.(error)
      throw error
    }

    if (options.skipAuthRefresh) throw error

    try {
      await rotateSession()
    } catch (refreshError) {
      if (
        refreshError instanceof ApiError &&
        refreshError.isSessionUnavailable &&
        !options.skipSessionHandling
      ) {
        sessionExpiredHandler?.(refreshError)
      }
      throw refreshError
    }

    try {
      return await rawRequest<T>(path, options)
    } catch (retryError) {
      if (
        retryError instanceof ApiError &&
        retryError.isSessionExpired &&
        !options.skipSessionHandling
      ) {
        sessionExpiredHandler?.(retryError)
      }
      throw retryError
    }
  }
}

export const http = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
}
