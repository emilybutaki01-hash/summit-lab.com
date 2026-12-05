import { describe, expect, it } from "vitest"
import { sanitizeVisitorPath } from "./visitor-path"

describe("sanitizeVisitorPath", () => {
  it("removes query strings and fragments", () => {
    expect(sanitizeVisitorPath("/blog/story?utm_source=newsletter#comments")).toBe("/blog/story")
  })

  it("normalizes invalid and overlong paths", () => {
    expect(sanitizeVisitorPath("blog/story")).toBe("/")
    expect(sanitizeVisitorPath(`/${"a".repeat(501)}`)).toHaveLength(500)
  })
})
