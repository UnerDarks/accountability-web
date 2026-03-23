import { api } from "@/lib/axios"
import { RoleModel, PermissionModel } from "../model/RoleModel"

export type CreateRolePayload  = { name: string; description?: string }
export type UpdateRolePayload  = { name: string; description?: string }
export type CreatePermissionPayload = { module: string; resource: string; action: string }

export const AdminRolesService = {
  // ── Roles ─────────────────────────────────────────────────────────────────
  async listRoles(): Promise<RoleModel[]> {
    const { data } = await api.get<RoleModel[]>("/roles")
    return data
  },

  async createRole(payload: CreateRolePayload): Promise<RoleModel> {
    const { data } = await api.post<RoleModel>("/roles", payload)
    return data
  },

  async updateRole(id: string, payload: UpdateRolePayload): Promise<RoleModel> {
    const { data } = await api.put<RoleModel>(`/roles/${id}`, payload)
    return data
  },

  async deleteRole(id: string): Promise<void> {
    await api.delete(`/roles/${id}`)
  },

  // ── Permissions per role ───────────────────────────────────────────────────
  async getPermissionsByRole(roleId: string): Promise<PermissionModel[]> {
    const { data } = await api.get<PermissionModel[]>(`/roles/${roleId}/permissions`)
    return data
  },

  async assignPermissionToRole(roleId: string, permissionId: string): Promise<void> {
    await api.post(`/roles/${roleId}/permissions/${permissionId}`)
  },

  async removePermissionFromRole(roleId: string, permissionId: string): Promise<void> {
    await api.delete(`/roles/${roleId}/permissions/${permissionId}`)
  },

  // ── Permissions catalog ────────────────────────────────────────────────────
  async listPermissions(): Promise<PermissionModel[]> {
    const { data } = await api.get<PermissionModel[]>("/permissions")
    return data
  },

  async createPermission(payload: CreatePermissionPayload): Promise<PermissionModel> {
    const { data } = await api.post<PermissionModel>("/permissions", payload)
    return data
  },

  async deletePermission(id: string): Promise<void> {
    await api.delete(`/permissions/${id}`)
  },

  // ── User ↔ Role ────────────────────────────────────────────────────────────
  async getUserRoles(userId: string): Promise<{ roleId: string; roleName: string }[]> {
    const { data } = await api.get(`/users/${userId}/roles`)
    return data
  },

  async assignRoleToUser(userId: string, roleId: string): Promise<void> {
    await api.post(`/users/${userId}/roles`, { roleId })
  },

  async removeRoleFromUser(userId: string, roleId: string): Promise<void> {
    await api.delete(`/users/${userId}/roles/${roleId}`)
  },
}
