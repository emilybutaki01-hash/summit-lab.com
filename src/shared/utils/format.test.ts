import { describe, expect, it } from "vitest"
import { format, greeting } from "./format"

describe("date formatting helpers", () => {
  it("returns an evening greeting for evening hours", () => {
    expect(greeting(new Date(2026, 0, 1, 19))).toBe("Good evening")
  })

  it("formats dates without an unreachable fallback", () => {
    expect(format(new Date(2026, 10, 30, 20, 6), "dd MMM yyyy HH:mm")).toMatch(
      /^\d{2} [A-Z][a-z]{2} 2026 20:06$/,
    )
  })
})
