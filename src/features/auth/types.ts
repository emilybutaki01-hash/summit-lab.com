export { PERMISSIONS, ROLES } from "@/config/permissions.config"
export type { PermissionCode, Role } from "@/config/permissions.config"

export interface AuthProfile {
  userId: string | number
  email: string
  fullName: string
  accountStatus: string
  mustChangePassword: boolean
  roles: string[]
  permissions: string[]
  accessTokenExpiresAt?: string | null
  tokenType?: string
}

export interface LoginRequest {
  identifier: string
  password: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export type SignOutReason =
  | "session_expired"
  | "idle"
  | "password_changed"
  | "signed_out"
  | "signed_out_all"
