import { useCallback, useMemo } from "react"
import { useAuth } from "../context/auth-provider"
import type { PermissionCode, Role } from "../types"

/** UI visibility helpers only. The backend remains the source of truth for access. */
export function usePermissions() {
  const { user } = useAuth()
  const roles = useMemo(() => new Set(user?.roles ?? []), [user?.roles])
  const permissions = useMemo(() => new Set(user?.permissions ?? []), [user?.permissions])
  const isSuperAdmin = roles.has("SUPER_ADMIN")
  const isAdmin = roles.has("ADMIN")
  const hasAdminBypass = isSuperAdmin || isAdmin

  const hasRole = useCallback((role: Role) => roles.has(role), [roles])
  const hasAnyRole = useCallback((list: Role[]) => list.some((role) => roles.has(role)), [roles])
  const hasPermission = useCallback(
    (code: PermissionCode) => hasAdminBypass || permissions.has(code),
    [hasAdminBypass, permissions],
  )

  return { isSuperAdmin, isAdmin, hasAdminBypass, hasRole, hasAnyRole, hasPermission }
}
