import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { setSessionExpiredHandler } from "@/services/api/client"
import { appConfig } from "@/config/app.config"
import { routes } from "@/config/routes.config"
import { ApiError } from "@/services/api/errors"
import { authService } from "../api/auth-service"
import type { AuthProfile, SignOutReason } from "../types"

type AuthStatus = "loading" | "authenticated" | "unauthenticated"

interface AuthContextValue {
  status: AuthStatus
  user: AuthProfile | null
  login: (identifier: string, password: string) => Promise<AuthProfile>
  logout: (reason?: SignOutReason) => Promise<void>
  logoutAll: () => Promise<void>
  endSession: (reason: SignOutReason) => void
  reloadProfile: () => Promise<AuthProfile | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthProfile | null>(null)
  const [status, setStatus] = useState<AuthStatus>("loading")
  const endingRef = useRef(false)

  const endSession = useCallback(
    (reason: SignOutReason) => {
      setUser(null)
      setStatus("unauthenticated")
      navigate(`${routes.login}?reason=${reason}`, { replace: true })
    },
    [navigate],
  )

  useEffect(() => {
    let cancelled = false
    authService
      .me({ silent: true })
      .then((profile) => {
        if (cancelled) return
        setUser(profile)
        setStatus("authenticated")
      })
      .catch(() => {
        if (cancelled) return
        setUser(null)
        setStatus("unauthenticated")
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setSessionExpiredHandler(() => {
      if (endingRef.current) return
      endingRef.current = true
      endSession("session_expired")
      setTimeout(() => {
        endingRef.current = false
      }, 1000)
    })
    return () => setSessionExpiredHandler(null)
  }, [endSession])

  const expiresAt = user?.accessTokenExpiresAt
  useEffect(() => {
    if (!expiresAt) return
    const expiry = Date.parse(expiresAt)
    if (Number.isNaN(expiry)) return
    const delay = Math.max(expiry - Date.now() - 60_000, 5_000)
    const timer = setTimeout(async () => {
      try {
        const response = await authService.refresh()
        const nextExpiry =
          response.data.accessTokenExpiresAt ??
          new Date(Date.now() + appConfig.accessTokenTtlSeconds * 1000).toISOString()
        setUser((previous) =>
          previous
            ? { ...response.data, accessTokenExpiresAt: nextExpiry }
            : previous,
        )
      } catch (error) {
        if (error instanceof ApiError && error.isSessionUnavailable) {
          endSession("session_expired")
        } else {
          toast.error("Session refresh failed", {
            description: error instanceof Error ? error.message : "The session could not be refreshed.",
          })
        }
      }
    }, delay)
    return () => clearTimeout(timer)
  }, [expiresAt, endSession])

  const login = useCallback(async (identifier: string, password: string) => {
    const profile = await authService.login({ identifier, password })
    setUser(profile)
    setStatus("authenticated")
    return profile
  }, [])

  const logout = useCallback(
    async (reason: SignOutReason = "signed_out") => {
      try {
        await authService.logout()
      } catch {
        // The local session is cleared regardless; the server session may already be gone.
      }
      endSession(reason)
    },
    [endSession],
  )

  const logoutAll = useCallback(async () => {
    await authService.logoutAll()
    endSession("signed_out_all")
  }, [endSession])

  const reloadProfile = useCallback(async () => {
    try {
      const profile = await authService.me()
      setUser(profile)
      return profile
    } catch {
      return null
    }
  }, [])

  const value = useMemo(
    () => ({ status, user, login, logout, logoutAll, endSession, reloadProfile }),
    [status, user, login, logout, logoutAll, endSession, reloadProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
