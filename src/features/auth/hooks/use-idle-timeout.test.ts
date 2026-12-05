import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"

const effectCleanups = vi.hoisted(() => [] as Array<() => void>)

vi.mock("react", () => ({
  useEffect: (effect: () => void | (() => void)) => {
    const cleanup = effect()
    if (cleanup) effectCleanups.push(cleanup)
  },
  useEffectEvent: <T extends (...args: never[]) => unknown>(callback: T) => callback,
}))

import { useIdleTimeout } from "./use-idle-timeout"

beforeEach(() => {
  vi.useFakeTimers()
  effectCleanups.length = 0
  vi.stubGlobal("window", new EventTarget())
})

afterEach(() => {
  for (const cleanup of effectCleanups) cleanup()
  effectCleanups.length = 0
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe("useIdleTimeout", () => {
  it("rechecks an idle timer that fires before the deadline", () => {
    const onIdle = vi.fn()
    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout")

    useIdleTimeout({
      enabled: true,
      timeoutMs: 180_000,
      warningMs: 15_000,
      onIdle,
    })

    const initialIdleCallback = setTimeoutSpy.mock.calls[1]?.[0]
    expect(typeof initialIdleCallback).toBe("function")
    if (typeof initialIdleCallback !== "function") throw new Error("Idle timer callback was not scheduled")

    vi.clearAllTimers()
    initialIdleCallback()
    expect(onIdle).not.toHaveBeenCalled()

    vi.advanceTimersByTime(180_000)
    expect(onIdle).toHaveBeenCalledOnce()

    const removeListener = vi.spyOn(window, "removeEventListener")
    const [cleanup] = effectCleanups.splice(0)
    cleanup()
    expect(removeListener).toHaveBeenCalledTimes(6)
  })

  it("resets on keyboard and pointer activity without keeping a stale timer", () => {
    const onIdle = vi.fn()
    const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout")

    useIdleTimeout({
      enabled: true,
      timeoutMs: 180_000,
      warningMs: 15_000,
      onIdle,
    })

    const staleIdleCallback = setTimeoutSpy.mock.calls[1]?.[0]
    expect(typeof staleIdleCallback).toBe("function")
    if (typeof staleIdleCallback !== "function") throw new Error("Idle timer callback was not scheduled")

    vi.advanceTimersByTime(100_000)
    window.dispatchEvent(new Event("pointermove"))
    staleIdleCallback()
    vi.advanceTimersByTime(50_000)
    window.dispatchEvent(new Event("keydown"))
    vi.advanceTimersByTime(179_999)

    expect(onIdle).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onIdle).toHaveBeenCalledOnce()

    effectCleanups.splice(0)[0]()
  })

  it("reports keyboard and pointer activity with a throttle while resetting on each event", () => {
    const onActivity = vi.fn()
    const onIdle = vi.fn()

    useIdleTimeout({
      enabled: true,
      timeoutMs: 180_000,
      activityThrottleMs: 30_000,
      onActivity,
      onIdle,
    })

    window.dispatchEvent(new Event("pointermove"))
    window.dispatchEvent(new Event("pointermove"))
    window.dispatchEvent(new Event("pointermove"))
    expect(onActivity).toHaveBeenCalledOnce()

    vi.advanceTimersByTime(30_000)
    window.dispatchEvent(new Event("keydown"))
    expect(onActivity).toHaveBeenCalledTimes(2)

    vi.advanceTimersByTime(150_000)
    expect(onIdle).not.toHaveBeenCalled()
    vi.advanceTimersByTime(30_000)
    expect(onIdle).toHaveBeenCalledOnce()

    effectCleanups.splice(0)[0]()
  })

  it("does not reset the idle timer for background API requests", async () => {
    const onIdle = vi.fn()
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true, data: {} }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    )

    useIdleTimeout({ enabled: true, timeoutMs: 180_000, onIdle })
    await http.get("/admin/background-poll")
    vi.advanceTimersByTime(180_000)

    expect(onIdle).toHaveBeenCalledOnce()
    effectCleanups.splice(0)[0]()
  })
})
