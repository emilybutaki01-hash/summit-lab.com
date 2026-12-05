import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { authService, normalizeProfile } from "./auth-service"

const response = { success: true, message: "ok", data: {}, timestamp: "" }

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("normalizeProfile", () => {
  it("preserves the backend's forced password-change instruction", () => {
    const profile = normalizeProfile({
      userId: "user-1",
      email: "admin@summitlab.local",
      roles: ["SUPER_ADMIN"],
      mustChangePassword: true,
    })

    expect(profile.mustChangePassword).toBe(true)
  })

  it("does not infer a password change from a role when the backend flag is absent", () => {
    const profile = normalizeProfile({
      userId: "user-1",
      email: "admin@summitlab.local",
      roles: ["SUPER_ADMIN"],
    })

    expect(profile.mustChangePassword).toBe(false)
  })

  it("preserves the cookie-backed authentication endpoint methods and payloads", async () => {
    const post = vi.spyOn(http, "post").mockResolvedValue(response as never)
    const get = vi.spyOn(http, "get").mockResolvedValue(response as never)
    const credentials = { identifier: "person", password: "password" }
    const passwordChange = {
      currentPassword: "old-password",
      newPassword: "new-password",
      confirmPassword: "new-password",
    }

    await authService.login(credentials)
    await authService.me({ silent: true })
    await authService.changePassword(passwordChange)
    await authService.refresh()
    await authService.logout()
    await authService.logoutAll()

    expect(post.mock.calls).toEqual([
      ["/auth/login", credentials, { skipAuthRefresh: true, skipSessionHandling: true }],
      ["/auth/change-password", passwordChange],
      ["/auth/refresh", undefined, { skipAuthRefresh: true, skipSessionHandling: true }],
      ["/auth/logout", undefined, { skipAuthRefresh: true, skipSessionHandling: true }],
      ["/auth/logout-all"],
    ])
    expect(get.mock.calls).toEqual([
      ["/auth/me", { skipAuthRefresh: true, skipSessionHandling: true }],
    ])
  })

  it("normalizes the backend AuthResponse.user on login and refresh", async () => {
    const backendResponse = {
      user: {
        id: "user-1",
        username: "summit-admin",
        email: "admin@example.test",
        firstName: "Summit",
        lastName: "Admin",
        mustChangePassword: false,
        roles: ["ROLE_SUPER_ADMIN"],
        permissions: ["USER_VIEW"],
      },
      mustChangePassword: true,
    }
    const post = vi.spyOn(http, "post")
      .mockResolvedValueOnce({ data: backendResponse } as never)
      .mockResolvedValueOnce({ data: backendResponse } as never)

    const loggedIn = await authService.login({ identifier: "summit-admin", password: "pass" })
    const refreshed = await authService.refresh()

    expect(loggedIn).toMatchObject({
      userId: "user-1",
      email: "admin@example.test",
      fullName: "Summit Admin",
      roles: ["SUPER_ADMIN"],
      permissions: ["USER_VIEW"],
      mustChangePassword: true,
    })
    expect(refreshed.data).toEqual(loggedIn)
    expect(post).toHaveBeenNthCalledWith(
      1,
      "/auth/login",
      { identifier: "summit-admin", password: "pass" },
      { skipAuthRefresh: true, skipSessionHandling: true },
    )
  })

  it("normalizes the backend profile DTO returned by the startup session probe", async () => {
    vi.spyOn(http, "get").mockResolvedValue({
      data: {
        id: "user-2",
        username: "summit-admin",
        email: "admin@example.test",
        firstName: "Summit",
        lastName: "Admin",
        mustChangePassword: false,
        roles: ["ROLE_SUPER_ADMIN"],
        permissions: ["USER_VIEW"],
      },
    } as never)

    await expect(authService.me()).resolves.toMatchObject({
      userId: "user-2",
      email: "admin@example.test",
      fullName: "Summit Admin",
      roles: ["SUPER_ADMIN"],
      permissions: ["USER_VIEW"],
    })
  })

  it("sends the entered identifier and backend CSRF header through the same-origin API", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input)
      const body = url.endsWith("/auth/csrf")
        ? {
            success: true,
            data: { headerName: "X-XSRF-TOKEN", token: "csrf-value" },
          }
        : {
            success: true,
            data: {
              user: {
                id: "user-1",
                username: "summit-admin",
                email: "admin@example.test",
                firstName: "Summit",
                lastName: "Admin",
                roles: ["SUPER_ADMIN"],
                permissions: [],
              },
              mustChangePassword: false,
            },
          }
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    })
    vi.stubGlobal("fetch", fetchMock)

    await authService.login({ identifier: "summit-admin", password: "password" })

    const [csrfUrl, csrfInit] = fetchMock.mock.calls[0]
    const [loginUrl, loginInit] = fetchMock.mock.calls[1]
    expect(String(csrfUrl)).toMatch(/\/api\/v1\/auth\/csrf$/)
    expect(csrfInit?.credentials).toBe("include")
    expect(String(loginUrl)).toMatch(/\/api\/v1\/auth\/login$/)
    expect(loginInit?.credentials).toBe("include")
    expect(JSON.parse(String(loginInit?.body))).toEqual({
      identifier: "summit-admin",
      password: "password",
    })
    expect(new Headers(loginInit?.headers).get("X-XSRF-TOKEN")).toBe("csrf-value")
  })

  it("shares the in-flight silent current-user probe", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(response as never)

    await Promise.all([
      authService.me({ silent: true }),
      authService.me({ silent: true }),
    ])

    expect(get).toHaveBeenCalledOnce()
    expect(get).toHaveBeenCalledWith(
      "/auth/me",
      { skipAuthRefresh: true, skipSessionHandling: true },
    )
  })

  it("records activity with a bodyless authenticated POST through the shared client", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input).endsWith("/auth/csrf")) {
        return new Response(JSON.stringify({
          success: true,
          message: "CSRF token ready",
          data: { headerName: "X-XSRF-TOKEN", token: "csrf-value" },
        }), { status: 200, headers: { "Content-Type": "application/json" } })
      }
      return new Response(JSON.stringify({
        success: true,
        message: "Session activity recorded",
        timestamp: "2026-11-29T00:00:00Z",
      }), { status: 200, headers: { "Content-Type": "application/json" } })
    })
    vi.stubGlobal("fetch", fetchMock)

    await authService.recordActivity()

    const [activityUrl, activityInit] = fetchMock.mock.calls[1]
    expect(String(activityUrl)).toMatch(/\/api\/v1\/auth\/activity$/)
    expect(activityInit?.method).toBe("POST")
    expect(activityInit?.body).toBeUndefined()
    expect(activityInit?.credentials).toBe("include")
    expect(new Headers(activityInit?.headers).get("X-XSRF-TOKEN")).toBe("csrf-value")
  })
})
