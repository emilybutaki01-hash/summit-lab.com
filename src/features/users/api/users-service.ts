import { http } from "@/services/api/client"
import type { QueryParams } from "@/services/api/types"

/*
 * Request payload and response shapes for administration endpoints must be
 * derived from the backend DTOs before building admin screens. Until then they
 * stay generic so no contract is invented on the frontend.
 */
type Id = string | number

export const usersService = {
  list: <T = unknown>(query?: QueryParams) => http.get<T>("/admin/users", { query }),
  get: <T = unknown>(id: Id) => http.get<T>(`/admin/users/${id}`),
  create: <T = unknown>(payload: unknown) => http.post<T>("/admin/users", payload),
  update: <T = unknown>(id: Id, payload: unknown) => http.put<T>(`/admin/users/${id}`, payload),
  setStatus: <T = unknown>(id: Id, payload: { status: string }) =>
    http.patch<T>(`/admin/users/${id}/status`, payload),
  unlock: <T = unknown>(id: Id) => http.post<T>(`/admin/users/${id}/unlock`),
  assignRoles: <T = unknown>(id: Id, payload: unknown) => http.post<T>(`/admin/users/${id}/roles`, payload),
  removeRoles: <T = unknown>(id: Id, payload: unknown) => http.delete<T>(`/admin/users/${id}/roles`, { body: payload }),
  remove: <T = unknown>(id: Id) => http.delete<T>(`/admin/users/${id}`),
}
