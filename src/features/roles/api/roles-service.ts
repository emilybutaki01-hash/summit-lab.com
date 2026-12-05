import { http } from "@/services/api/client"
import type { QueryParams } from "@/services/api/types"

type Id = string | number

export const rolesService = {
  list: <T = unknown>(query?: QueryParams) => http.get<T>("/admin/roles", { query }),
  get: <T = unknown>(id: Id) => http.get<T>(`/admin/roles/${id}`),
  create: <T = unknown>(payload: unknown) => http.post<T>("/admin/roles", payload),
  update: <T = unknown>(id: Id, payload: unknown) => http.put<T>(`/admin/roles/${id}`, payload),
  remove: <T = unknown>(id: Id) => http.delete<T>(`/admin/roles/${id}`),
  activate: <T = unknown>(id: Id) =>
    http.patch<T>(`/admin/roles/${id}/activate`),
  deactivate: <T = unknown>(id: Id) =>
    http.patch<T>(`/admin/roles/${id}/deactivate`),
  addPermissions: <T = unknown>(id: Id, payload: unknown) =>
    http.post<T>(`/admin/roles/${id}/permissions`, payload),
  removePermissions: <T = unknown>(id: Id, payload: unknown) =>
    http.delete<T>(`/admin/roles/${id}/permissions`, { body: payload }),
}

export const permissionsService = {
  list: <T = unknown>(query?: QueryParams) => http.get<T>("/admin/permissions", { query }),
}
