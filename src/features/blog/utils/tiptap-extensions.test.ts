import { describe, expect, it } from "vitest"
import { flattenExtensions } from "@tiptap/core"
import { blogExtensions } from "./tiptap-extensions"

describe("Blog Tiptap extensions", () => {
  it("registers each extension name once", () => {
    const names = flattenExtensions(blogExtensions).map((extension) => extension.name)

    expect(names.filter((name) => name === "link")).toHaveLength(1)
    expect(names.filter((name) => name === "underline")).toHaveLength(1)
    expect(new Set(names).size).toBe(names.length)
  })
})
