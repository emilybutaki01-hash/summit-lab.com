import { afterEach, describe, expect, it, vi } from "vitest"
import { http, setSessionExpiredHandler } from "./client"

afterEach(() => {
  setSessionExpiredHandler(null)
  vi.unstubAllGlobals()
})

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })
}

function csrfResponse() {
  return jsonResponse(200, {
    success: true,
    message: "CSRF token ready",
    data: { headerName: "X-XSRF-TOKEN", token: "csrf-value" },
  })
}

describe("API client CSRF handling", () => {
  it("uses the header name returned by the CSRF endpoint", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            message: "CSRF token ready",
            data: { headerName: "X-SERVICE-CSRF", token: "csrf-value" },
            timestamp: "2026-11-27T00:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ success: true, message: "Authenticated", data: {}, timestamp: "2026-11-27T00:00:00Z" }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
    vi.stubGlobal("fetch", fetchMock)

    await http.post("/auth/login", { identifier: "person", password: "password" })

    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/api\/v1\/auth\/csrf$/)
    expect(fetchMock.mock.calls[0][1]?.credentials).toBe("include")
    const request = fetchMock.mock.calls[1][1] as RequestInit
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/api\/v1\/auth\/login$/)
    expect(request.credentials).toBe("include")
    expect(new Headers(request.headers).get("X-SERVICE-CSRF")).toBe("csrf-value")
    expect(new Headers(request.headers).has("Authorization")).toBe(false)
  })
})

describe("API client authentication handling", () => {
  it("does not refresh or redirect for an unauthenticated public request", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn(async () => jsonResponse(401, {
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
      message: "Authentication is required",
    }))
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(http.get("/public/blog/articles", {
      skipAuthRefresh: true,
      skipSessionHandling: true,
    })).rejects.toMatchObject({ code: "AUTHENTICATION_REQUIRED" })

    expect(onExpired).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it("ends the session only for a confirmed SESSION_EXPIRED response", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith("/auth/csrf")) return csrfResponse()
      return jsonResponse(401, {
        status: 401,
        code: "SESSION_EXPIRED",
        message: "Session expired",
      })
    })
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(http.get("/admin/content")).rejects.toMatchObject({ code: "SESSION_EXPIRED" })

    expect(onExpired).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/auth/refresh"))).toBe(false)
  })

  it("uses the refresh error and ends the session when the refresh cookie is missing", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith("/auth/csrf")) return csrfResponse()
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(401, {
          status: 401,
          code: "REFRESH_TOKEN_MISSING",
          message: "Refresh token cookie is missing",
        })
      }
      return jsonResponse(401, { status: 401, code: "AUTH_REQUIRED", message: "Not authenticated" })
    })
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(http.get("/admin/content")).rejects.toMatchObject({
      code: "REFRESH_TOKEN_MISSING",
      message: "Refresh token cookie is missing",
    })

    expect(onExpired).toHaveBeenCalledOnce()
    expect(onExpired.mock.calls[0][0]).toMatchObject({ code: "REFRESH_TOKEN_MISSING" })
  })

  it("preserves a confirmed refresh expiry after a Save request's generic 401", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith("/auth/csrf")) return csrfResponse()
      if (url.endsWith("/auth/refresh")) {
        return jsonResponse(401, {
          status: 401,
          code: "SESSION_EXPIRED",
          message: "Refresh session expired",
        })
      }
      return jsonResponse(401, { status: 401, code: "AUTH_REQUIRED", message: "Not authenticated" })
    })
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(http.post("/admin/content/save", { title: "Draft" })).rejects.toMatchObject({
      code: "SESSION_EXPIRED",
      message: "Refresh session expired",
    })

    expect(onExpired).toHaveBeenCalledOnce()
    expect(onExpired.mock.calls[0][0]).toMatchObject({
      code: "SESSION_EXPIRED",
      message: "Refresh session expired",
    })
  })

  it("does not log out for a 403 or a transient refresh failure", async () => {
    const onExpired = vi.fn()
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith("/auth/csrf")) return csrfResponse()
      if (url.endsWith("/admin/forbidden")) {
        return jsonResponse(403, { status: 403, code: "FORBIDDEN", message: "Forbidden" })
      }
      if (url.endsWith("/auth/refresh")) throw new TypeError("Network unavailable")
      return jsonResponse(401, { status: 401, code: "AUTH_REQUIRED", message: "Not authenticated" })
    })
    vi.stubGlobal("fetch", fetchMock)
    setSessionExpiredHandler(onExpired)

    await expect(http.get("/admin/forbidden")).rejects.toMatchObject({ status: 403 })
    await expect(http.get("/admin/content")).rejects.toMatchObject({ code: "NETWORK_ERROR" })

    expect(onExpired).not.toHaveBeenCalled()
  })

  it("shares an in-flight refresh across concurrent 401 responses", async () => {
    let refreshStarted!: () => void
    const refreshObserved = new Promise<void>((resolve) => {
      refreshStarted = resolve
    })
    let finishRefresh!: (response: Response) => void
    const refreshPending = new Promise<Response>((resolve) => {
      finishRefresh = resolve
    })
    let refreshCount = 0
    const requestCounts = new Map<string, number>()
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith("/auth/csrf")) return csrfResponse()
      if (url.endsWith("/auth/refresh")) {
        refreshCount += 1
        refreshStarted()
        return refreshPending
      }
      if (url.endsWith("/admin/first") || url.endsWith("/admin/second")) {
        const requestCount = (requestCounts.get(url) ?? 0) + 1
        requestCounts.set(url, requestCount)
        if (requestCount === 1) {
          return jsonResponse(401, { status: 401, code: "AUTH_REQUIRED", message: "Not authenticated" })
        }
      }
      return jsonResponse(200, { success: true, data: {} })
    })
    vi.stubGlobal("fetch", fetchMock)

    const first = http.get("/admin/first")
    const second = http.get("/admin/second")
    await refreshObserved
    finishRefresh(jsonResponse(200, { success: true, data: {} }))

    await expect(Promise.all([first, second])).resolves.toHaveLength(2)
    expect(refreshCount).toBe(1)
  })
})
