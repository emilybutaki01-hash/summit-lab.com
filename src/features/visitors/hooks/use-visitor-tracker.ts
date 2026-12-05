import { useEffect, useRef } from "react"
import { visitorService } from "../api/visitor-service"
import { sanitizeVisitorPath } from "../utils/visitor-path"

const VISITOR_ID_KEY = "summit_visitor_id"

function readStorage(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key)
  } catch (error) {
    console.warn("Visitor tracking storage is unavailable.", error)
    return null
  }
}

function writeStorage(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value)
  } catch (error) {
    console.warn("Visitor tracking storage is unavailable.", error)
  }
}

export function useVisitorTracker(currentPathname: string, enabled = true): void {
  const lastTrackedPathRef = useRef<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    const path = sanitizeVisitorPath(currentPathname)
    void (async () => {
      if (cancelled || lastTrackedPathRef.current === path) return
      lastTrackedPathRef.current = path
      try {
        const visitorToken = readStorage(window.localStorage, VISITOR_ID_KEY) ?? crypto.randomUUID()
        writeStorage(window.localStorage, VISITOR_ID_KEY, visitorToken)
        await visitorService.recordEvent({
          visitorToken,
          path,
          eventType: "PAGE_VIEW",
          referrer: document.referrer ? document.referrer.slice(0, 500) : undefined,
        })
      } catch (error) {
        console.warn("Unable to record a visitor event.", error)
      }
    })()
    return () => { cancelled = true }
  }, [currentPathname, enabled])
}
