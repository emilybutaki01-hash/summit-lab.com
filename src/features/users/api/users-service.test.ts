import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { usersService } from "./users-service"

const response = { success: true, message: "ok", data: {}, timestamp: "" }

afterEach(() => {
  vi.restoreAllMocks()
})

describe("user administration API contract", () => {
  it("preserves existing user endpoints, methods, query parameters, and payloads", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(response as never)
    const post = vi.spyOn(http, "post").mockResolvedValue(response as never)
    const put = vi.spyOn(http, "put").mockResolvedValue(response as never)
    const patch = vi.spyOn(http, "patch").mockResolvedValue(response as never)
    const query = { page: 1, size: 25 }
    const createPayload = { email: "person@example.com" }
    const updatePayload = { fullName: "Example Person" }
    const rolePayload = { roleIds: ["staff"] }

    await usersService.list(query)
    await usersService.get("person-1")
    await usersService.create(createPayload)
    await usersService.update("person-1", updatePayload)
    await usersService.setStatus("person-1", { status: "DISABLED" })
    await usersService.unlock("person-1")
    await usersService.assignRoles("person-1", rolePayload)

    expect(get.mock.calls).toEqual([
      ["/admin/users", { query }],
      ["/admin/users/person-1"],
    ])
    expect(post.mock.calls).toEqual([
      ["/admin/users", createPayload],
      ["/admin/users/person-1/unlock"],
      ["/admin/users/person-1/roles", rolePayload],
    ])
    expect(put.mock.calls).toEqual([
      ["/admin/users/person-1", updatePayload],
    ])
    expect(patch.mock.calls).toEqual([
      ["/admin/users/person-1/status", { status: "DISABLED" }],
    ])
  })
})
