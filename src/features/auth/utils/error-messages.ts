import { ErrorCodes, isApiError } from "@/services/api/errors"
import type { SignOutReason } from "../types"

export interface FriendlyError {
  title: string
  description: string
}

export function describeLoginError(error: unknown): FriendlyError {
  if (!isApiError(error)) {
    return { title: "Something went wrong", description: "An unexpected error occurred. Please try again." }
  }
  const code = error.code.toUpperCase()

  if (error.code === ErrorCodes.NETWORK_ERROR) return { title: "Server unreachable", description: error.message }
  if (error.isCsrfFailure) return { title: "Security check failed", description: error.message }
  if (error.status === 423 || code.includes("LOCK")) {
    return {
      title: "Account locked",
      description: error.message || "Your account is locked. A Super Admin must unlock it before you can sign in.",
    }
  }
  if (error.status === 429 || code.includes("THROTTL") || code.includes("TOO_MANY")) {
    return {
      title: "Too many attempts",
      description: error.message || "Sign-in is temporarily throttled. Please wait a few minutes and try again.",
    }
  }
  if (code.includes("DISABLED") || code.includes("INACTIVE")) {
    return { title: "Account unavailable", description: error.message }
  }
  if (error.status === 401 || error.status === 400) {
    return { title: "Sign-in failed", description: error.message || "Invalid credentials." }
  }
  return { title: "Sign-in failed", description: error.message || "Please try again." }
}

export function describeChangePasswordError(error: unknown): FriendlyError {
  if (!isApiError(error)) {
    return { title: "Something went wrong", description: "An unexpected error occurred. Please try again." }
  }
  if (error.code === ErrorCodes.NETWORK_ERROR) return { title: "Server unreachable", description: error.message }
  if (error.isCsrfFailure) return { title: "Security check failed", description: error.message }
  // Policy violations can currently surface as 500 responses from the backend.
  if (error.status >= 500) {
    return {
      title: "Password not accepted",
      description: error.message || "The new password doesn't meet the password policy.",
    }
  }
  return { title: "Password not changed", description: error.message || "Please review the fields and try again." }
}

export const SIGN_OUT_NOTICES: Record<SignOutReason, { title: string; description: string; tone: "info" | "warning" }> = {
  session_expired: {
    title: "Session expired",
    description: "For your security, please sign in again.",
    tone: "warning",
  },
  idle: {
    title: "Signed out for inactivity",
    description: "You were inactive for a while, so we ended your session.",
    tone: "warning",
  },
  password_changed: {
    title: "Password updated",
    description: "All sessions were signed out. Sign in with your new password.",
    tone: "info",
  },
  signed_out: { title: "Signed out", description: "You have signed out successfully.", tone: "info" },
  signed_out_all: {
    title: "Signed out everywhere",
    description: "All of your sessions on every device have been revoked.",
    tone: "info",
  },
}
