import { useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { appConfig } from "@/config/app.config"
import { routes } from "@/config/routes.config"
import { FullScreenLoader } from "@/shared/components/feedback/full-screen-loader"
import { useAuth } from "../context/auth-provider"
import { useIdleTimeout } from "../hooks/use-idle-timeout"
import type { PermissionCode } from "../types"
import { usePermissions } from "../hooks/use-permissions"

const IDLE_TOAST_ID = "idle-warning"
function SessionWatcher() {
  const { logout } = useAuth()
  const timeoutMs = appConfig.idleTimeoutSeconds * 1000
  const warningMs = timeoutMs >= 30_000 ? 15_000 : 0

  useIdleTimeout({
    enabled: timeoutMs > 0,
    timeoutMs,
    warningMs,
    onWarning: () =>
      toast.warning("Are you still there?", {
        id: IDLE_TOAST_ID,
        description: "You'll be signed out soon due to inactivity. Move your mouse or press a key to stay signed in.",
        duration: warningMs,
      }),
    onActive: () => toast.dismiss(IDLE_TOAST_ID),
    onIdle: () => {
      toast.dismiss(IDLE_TOAST_ID)
      void logout("idle")
    },
  })
  return null
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { status, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const pathname = location.pathname
  const onPasswordPage = pathname.startsWith(routes.changePassword)
  const mustChange = Boolean(user?.mustChangePassword)

  useEffect(() => {
    if (status === "unauthenticated") navigate(routes.login, { replace: true })
    else if (status === "authenticated" && mustChange && !onPasswordPage) navigate(routes.changePassword, { replace: true })
  }, [status, mustChange, onPasswordPage, navigate])

  if (status !== "authenticated" || (mustChange && !onPasswordPage)) {
    return <FullScreenLoader label="Verifying your session" />
  }

  return (
    <>
      <SessionWatcher />
      {children}
    </>
  )
}

export function RedirectIfAuthenticated({ children }: { children: React.ReactNode }) {
  const { status, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (status === "authenticated") navigate(user?.mustChangePassword ? routes.changePassword : routes.dashboard, { replace: true })
  }, [status, user?.mustChangePassword, navigate])

  if (status === "loading") return <FullScreenLoader label="Loading Summit Lab" />
  return <>{children}</>
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: PermissionCode
  children: React.ReactNode
}) {
  const { status } = useAuth()
  const { hasPermission } = usePermissions()

  if (status !== "authenticated") return <FullScreenLoader label="Verifying permissions" />
  if (!hasPermission(permission)) {
    return (
      <div className="flex min-h-[280px] items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-destructive/30 bg-destructive/5 p-5 text-center">
          <p className="font-semibold">Permission denied</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your account does not have permission to access this area.
          </p>
        </div>
      </div>
    )
  }
  return <>{children}</>
}
