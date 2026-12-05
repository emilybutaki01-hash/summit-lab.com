import { useEffect, useEffectEvent } from "react"

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const

interface IdleTimeoutOptions {
  enabled: boolean
  timeoutMs: number
  warningMs?: number
  activityThrottleMs?: number
  onIdle: () => void
  onWarning?: () => void
  onActive?: () => void
  onActivity?: () => void
}

export function useIdleTimeout({
  enabled,
  timeoutMs,
  warningMs = 0,
  activityThrottleMs = 30_000,
  onIdle,
  onWarning,
  onActive,
  onActivity,
}: IdleTimeoutOptions) {
  const handleIdle = useEffectEvent(onIdle)
  const handleWarning = useEffectEvent(() => onWarning?.())
  const handleActive = useEffectEvent(() => onActive?.())
  const handleActivity = useEffectEvent(() => onActivity?.())

  useEffect(() => {
    if (!enabled || timeoutMs <= 0) return
    let idleTimer: ReturnType<typeof setTimeout>
    let warningTimer: ReturnType<typeof setTimeout>
    let warned = false
    let lastActivityAt = performance.now()
    let lastReportedActivityAt: number | null = null
    let scheduleVersion = 0

    const checkIdle = (version: number) => {
      if (version !== scheduleVersion) return
      const remainingMs = timeoutMs - (performance.now() - lastActivityAt)
      if (remainingMs > 0) {
        idleTimer = setTimeout(() => checkIdle(version), remainingMs)
        return
      }
      handleIdle()
    }

    const checkWarning = (version: number) => {
      if (version !== scheduleVersion) return
      const remainingMs = timeoutMs - (performance.now() - lastActivityAt)
      if (remainingMs > warningMs) {
        warningTimer = setTimeout(() => checkWarning(version), remainingMs - warningMs)
        return
      }
      if (remainingMs > 0) {
        warned = true
        handleWarning()
      }
    }

    const schedule = (activity = false) => {
      if (activity) lastActivityAt = performance.now()
      const version = ++scheduleVersion
      clearTimeout(idleTimer)
      clearTimeout(warningTimer)
      if (warned) {
        warned = false
        handleActive()
      }
      const remainingMs = timeoutMs - (performance.now() - lastActivityAt)
      if (warningMs > 0 && timeoutMs > warningMs) {
        warningTimer = setTimeout(() => checkWarning(version), Math.max(remainingMs - warningMs, 0))
      }
      idleTimer = setTimeout(() => checkIdle(version), Math.max(remainingMs, 0))
    }

    const onUserActivity = () => {
      schedule(true)
      const now = performance.now()
      if (lastReportedActivityAt !== null && now - lastReportedActivityAt < activityThrottleMs) return
      lastReportedActivityAt = now
      handleActivity()
    }

    for (const event of ACTIVITY_EVENTS) window.addEventListener(event, onUserActivity, { passive: true })
    schedule()

    return () => {
      clearTimeout(idleTimer)
      clearTimeout(warningTimer)
      for (const event of ACTIVITY_EVENTS) window.removeEventListener(event, onUserActivity)
    }
  }, [enabled, timeoutMs, warningMs, activityThrottleMs])
}
