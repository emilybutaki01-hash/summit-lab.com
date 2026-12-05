import { afterEach, describe, expect, it, vi } from "vitest"
import { http } from "@/services/api/client"
import { permissionsService, rolesService } from "./roles-service"

const response = { success: true, message: "ok", data: {}, timestamp: "" }

afterEach(() => {
  vi.restoreAllMocks()
})

describe("role and permission API contract", () => {
  it("preserves existing role and permission endpoints, methods, and payloads", async () => {
    const get = vi.spyOn(http, "get").mockResolvedValue(response as never)
    const post = vi.spyOn(http, "post").mockResolvedValue(response as never)
    const put = vi.spyOn(http, "put").mockResolvedValue(response as never)
    const remove = vi.spyOn(http, "delete").mockResolvedValue(response as never)
    const query = { search: "staff" }
    const createPayload = { name: "STAFF" }
    const updatePayload = { description: "Staff role" }
    const permissionsPayload = { permissionCodes: ["SURVEY_VIEW"] }

    await rolesService.list(query)
    await rolesService.get("role-1")
    await rolesService.create(createPayload)
    await rolesService.update("role-1", updatePayload)
    await rolesService.remove("role-1")
    await rolesService.addPermissions("role-1", permissionsPayload)
    await rolesService.removePermissions("role-1", permissionsPayload)
    await permissionsService.list(query)

    expect(get.mock.calls).toEqual([
      ["/admin/roles", { query }],
      ["/admin/roles/role-1"],
      ["/admin/permissions", { query }],
    ])
    expect(post.mock.calls).toEqual([
      ["/admin/roles", createPayload],
      ["/admin/roles/role-1/permissions", permissionsPayload],
    ])
    expect(put.mock.calls).toEqual([
      ["/admin/roles/role-1", updatePayload],
    ])
    expect(remove.mock.calls).toEqual([
      ["/admin/roles/role-1"],
      ["/admin/roles/role-1/permissions", { body: permissionsPayload }],
    ])
  })
})
