import { fetchCsrfToken, http, withSharedSessionRefresh } from "@/services/api/client"
import type { AuthProfile, ChangePasswordRequest, LoginRequest } from "../types"
import { ApiError } from "@/services/api/errors"

type CodeEntry = string | { name?: string; code?: string }

type RawProfile = Omit<Partial<AuthProfile>, "roles" | "permissions"> & {
  id?: string | number
  username?: string
  firstName?: string
  lastName?: string
  accountStatus?: string
  roles?: CodeEntry[]
  permissions?: CodeEntry[]
}

interface AuthResponsePayload {
  user?: RawProfile
  mustChangePassword?: boolean
}

function isRawProfile(value: unknown): value is RawProfile {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function profileFromResponse(value: unknown): AuthProfile {
  if (!isRawProfile(value)) {
    throw new ApiError({
      status: 500,
      code: "INVALID_AUTH_PROFILE",
      message: "The server returned an invalid authentication profile.",
    })
  }

  const authResponse = value as RawProfile & AuthResponsePayload
  const rawProfile = isRawProfile(authResponse.user) ? authResponse.user : authResponse
  const profile = normalizeProfile(rawProfile)
  return {
    ...profile,
    userId: rawProfile.userId ?? rawProfile.id ?? "",
    email: rawProfile.email ?? "",
    fullName:
      rawProfile.fullName ||
      [rawProfile.firstName, rawProfile.lastName].filter(Boolean).join(" ") ||
      rawProfile.username ||
      rawProfile.email ||
      "",
    mustChangePassword:
      authResponse.mustChangePassword ?? rawProfile.mustChangePassword ?? false,
  }
}

function toCodes(values?: CodeEntry[]) {
  return (values ?? [])
    .map((value) => (typeof value === "string" ? value : (value.code ?? value.name ?? "")))
    .filter(Boolean)
    .map((value) => value.replace(/^ROLE_/, ""))
}

export function normalizeProfile(raw: RawProfile): AuthProfile {
  return {
    userId: raw.userId ?? "",
    email: raw.email ?? "",
    fullName: raw.fullName ?? raw.email ?? "",
    accountStatus: raw.accountStatus ?? "UNKNOWN",
    mustChangePassword: raw.mustChangePassword === true,
    roles: toCodes(raw.roles),
    permissions: toCodes(raw.permissions),
    accessTokenExpiresAt: raw.accessTokenExpiresAt ?? null,
    tokenType: raw.tokenType,
  }
}

const sessionOnly = { skipAuthRefresh: true, skipSessionHandling: true } as const
let silentProfileRequest: Promise<AuthProfile> | null = null

export const authService = {
  csrf: fetchCsrfToken,

  async login(credentials: LoginRequest) {
    const response = await http.post<AuthResponsePayload>("/auth/login", credentials, sessionOnly)
    return profileFromResponse(response.data)
  },

  async me(options?: { silent?: boolean }) {
    if (options?.silent && silentProfileRequest) return silentProfileRequest

    const request = http.get<RawProfile>("/auth/me", {
      // The startup probe is intentionally silent for visitors who are not
      // signed in. It must not turn a normal 401 into a refresh attempt.
      // Protected requests still use the client's normal refresh flow.
      ...(options?.silent ? sessionOnly : {}),
    }).then((response) => profileFromResponse(response.data))

    if (!options?.silent) return request
    silentProfileRequest = request.finally(() => {
      silentProfileRequest = null
    })
    return silentProfileRequest
  },

  changePassword(payload: ChangePasswordRequest) {
    return http.post<unknown>("/auth/change-password", payload)
  },

  async refresh() {
    const response = await withSharedSessionRefresh(() =>
      http.post<AuthResponsePayload>("/auth/refresh", undefined, sessionOnly),
    )
    return { ...response, data: profileFromResponse(response.data) }
  },

  logout() {
    return http.post<unknown>("/auth/logout", undefined, sessionOnly)
  },

  logoutAll() {
    return http.post<unknown>("/auth/logout-all")
  },
  sessionStatus() {
    return http.get<unknown>("/auth/session-status")
  },
  sessions() {
    return http.get<unknown>("/auth/sessions")
  },
  revokeSession(sessionId: string) {
    return http.post<unknown>(`/auth/sessions/${encodeURIComponent(sessionId)}/revoke`)
  },
  forgotPassword(payload: { email: string }) {
    return http.post<unknown>("/auth/forgot-password", payload)
  },
  resetPassword(payload: { token: string; newPassword: string; confirmPassword: string }) {
    return http.post<unknown>("/auth/reset-password", payload)
  },
  profile() {
    return http.get<RawProfile>("/profile").then((response) => profileFromResponse(response.data))
  },
  updateProfile(payload: RawProfile) {
    return http.put<RawProfile>("/profile", payload).then((response) => profileFromResponse(response.data))
  },
}
